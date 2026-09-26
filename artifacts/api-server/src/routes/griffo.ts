import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { db, griffoRecords, griffoAudit, griffoUsers } from "@workspace/db";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  CreateRecordBody, CreateRecordParams, CreateRecordResponse,
  UpdateRecordBody, UpdateRecordParams, UpdateRecordResponse,
  DeleteRecordParams, ListRecordsParams, ListRecordsResponse,
  GetDashboardResponse, GetInsightsResponse, ListAuditResponse, GetSessionResponse,
  ListUsersResponse, UpdateUserRoleParams, UpdateUserRoleBody, UpdateUserRoleResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const resources = ["vehicles", "customers", "contracts", "charges", "maintenance", "fines", "tasks"] as const;
type ResourceName = typeof resources[number];
type Role = "administrador" | "financeiro" | "operacoes" | "atendimento";
const writeRoles: Record<ResourceName, Role[]> = {
  vehicles: ["administrador", "operacoes"],
  customers: ["administrador", "atendimento", "operacoes"],
  contracts: ["administrador", "operacoes", "atendimento"],
  charges: ["administrador", "financeiro"],
  maintenance: ["administrador", "operacoes"],
  fines: ["administrador", "operacoes", "financeiro"],
  tasks: ["administrador", "financeiro", "operacoes", "atendimento"],
};

type AuthedRequest = Request & { griffoUser?: { id: string; role: Role } };
async function requireGriffo(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  const clerkId = getAuth(req).userId;
  if (!clerkId) { res.status(401).json({ error: "Faça login para acessar o Griffo Rentals." }); return; }
  let [user] = await db.select().from(griffoUsers).where(eq(griffoUsers.clerkId, clerkId)).limit(1);
  if (!user) {
    user = await db.transaction(async tx => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(3744321)`);
      const result = await tx.execute(sql`
        INSERT INTO griffo_users (clerk_id, role)
        VALUES (${clerkId}, CASE WHEN NOT EXISTS (SELECT 1 FROM griffo_users) THEN 'administrador' ELSE 'atendimento' END)
        ON CONFLICT (clerk_id) DO UPDATE SET clerk_id = excluded.clerk_id
        RETURNING id, clerk_id, role
      `);
      return result.rows[0] as typeof user;
    });
  }
  req.griffoUser = { id: clerkId, role: user.role as Role };
  next();
}
router.use("/griffo", requireGriffo);

const getResource = (value: unknown): ResourceName | null =>
  typeof value === "string" && resources.includes(value as ResourceName) ? value as ResourceName : null;
const numeric = (v: unknown) => typeof v === "number" && Number.isFinite(v) ? v : 0;
const text = (v: unknown) => typeof v === "string" ? v : "";
const recordJson = (r: typeof griffoRecords.$inferSelect) => ({
  id: r.id, resource: r.resource, data: r.data, demo: r.demo,
  createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString(),
});
function canWrite(req: AuthedRequest, res: Response, resource: ResourceName): boolean {
  if (writeRoles[resource].includes(req.griffoUser!.role)) return true;
  res.status(403).json({ error: "Seu perfil não pode alterar este módulo." });
  return false;
}
const allowed: Record<ResourceName, string[]> = {
  vehicles: ["plate","vin","model","year","odometer","battery","insurance","registration","tracker","acquisitionCost","status","location","lastPosition","ignition","geofence","weeklyPrice","notes"],
  customers: ["name","cpf","cnh","cnhExpiry","address","phone","email","uberId","ninetyNineId","score","deposit","reviewStatus","notes"],
  contracts: ["vehicleId","customerId","weeklyPrice","kmAllowance","deposit","dueDay","startDate","endDate","status","deliveryChecklist","returnChecklist","documentNote","photos","signatureStatus","notes"],
  charges: ["contractId","amount","dueDate","status","method","paidAt","lateFee","interest","collectionStage","notes"],
  maintenance: ["vehicleId","type","scheduledDate","category","shop","budget","cost","status","notes"],
  fines: ["vehicleId","customerId","amount","date","description","status","notes"],
  tasks: ["title","kind","dueDate","priority","status","assignee","notes"],
};
function validData(resource: ResourceName, data: Record<string, unknown>): boolean {
  return Object.keys(data).every(k => allowed[resource].includes(k)) &&
    Object.values(data).every(v => v === null || ["string","number","boolean"].includes(typeof v) || Array.isArray(v));
}

router.get("/griffo/session", (req: AuthedRequest, res): void => {
  res.json(GetSessionResponse.parse({ userId: req.griffoUser!.id, role: req.griffoUser!.role }));
});

router.get("/griffo/users", async (req: AuthedRequest, res): Promise<void> => {
  if (req.griffoUser!.role !== "administrador") { res.status(403).json({ error: "Acesso restrito ao administrador." }); return; }
  const users = await db.select().from(griffoUsers).orderBy(griffoUsers.id);
  res.json(ListUsersResponse.parse(users.map(u => ({ id: u.id, userId: u.clerkId, role: u.role }))));
});

router.patch("/griffo/users/:id", async (req: AuthedRequest, res): Promise<void> => {
  if (req.griffoUser!.role !== "administrador") { res.status(403).json({ error: "Acesso restrito ao administrador." }); return; }
  const params = UpdateUserRoleParams.safeParse(req.params);
  const body = UpdateUserRoleBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Perfil inválido." }); return; }
  const result = await db.transaction(async tx => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(3744321)`);
    const [current] = await tx.select().from(griffoUsers).where(eq(griffoUsers.id, params.data.id)).limit(1);
    if (!current) return { error: "Usuário não encontrado." };
    if (current.role === "administrador" && body.data.role !== "administrador") {
      const admins = await tx.select({ id: griffoUsers.id }).from(griffoUsers).where(eq(griffoUsers.role, "administrador"));
      if (admins.length <= 1) return { error: "Não é possível remover o último administrador." };
    }
    const [updated] = await tx.update(griffoUsers).set({ role: body.data.role }).where(eq(griffoUsers.id, params.data.id)).returning();
    await tx.insert(griffoAudit).values({ action: `perfil: ${current.role} → ${updated.role}`, resource: "users", recordId: updated.id, actor: req.griffoUser!.id });
    return { user: updated };
  });
  if ("error" in result) { res.status(result.error === "Usuário não encontrado." ? 404 : 409).json({ error: result.error }); return; }
  res.json(UpdateUserRoleResponse.parse({ id: result.user.id, userId: result.user.clerkId, role: result.user.role }));
});

router.get("/griffo/records/:resource", async (req, res): Promise<void> => {
  const parsed = ListRecordsParams.safeParse(req.params);
  if (!parsed.success) { res.status(400).json({ error: "Módulo inválido." }); return; }
  const rows = await db.select().from(griffoRecords).where(eq(griffoRecords.resource, parsed.data.resource)).orderBy(desc(griffoRecords.updatedAt));
  res.json(ListRecordsResponse.parse(rows.map(recordJson)));
});

router.post("/griffo/records/:resource", async (req: AuthedRequest, res): Promise<void> => {
  const params = CreateRecordParams.safeParse(req.params);
  const body = CreateRecordBody.safeParse(req.body);
  const resource = getResource(params.data?.resource);
  if (!resource || !body.success || !validData(resource, body.data.data)) { res.status(400).json({ error: "Dados inválidos para este módulo." }); return; }
  if (!canWrite(req, res, resource)) return;
  const row = await db.transaction(async tx => {
    const [record] = await tx.insert(griffoRecords).values({ resource, data: body.data.data }).returning();
    await tx.insert(griffoAudit).values({ action: "criação", resource, recordId: record.id, actor: req.griffoUser!.id });
    return record;
  });
  res.status(201).json(CreateRecordResponse.parse(recordJson(row)));
});

router.patch("/griffo/records/:resource/:id", async (req: AuthedRequest, res): Promise<void> => {
  const params = UpdateRecordParams.safeParse(req.params);
  const body = UpdateRecordBody.safeParse(req.body);
  const resource = getResource(params.data?.resource);
  if (!resource || !body.success || !validData(resource, body.data.data)) { res.status(400).json({ error: "Dados inválidos." }); return; }
  if (!canWrite(req, res, resource)) return;
  const row = await db.transaction(async tx => {
    const [old] = await tx.select().from(griffoRecords).where(and(eq(griffoRecords.id, params.data!.id), eq(griffoRecords.resource, resource))).limit(1);
    if (!old) return null;
    const [updated] = await tx.update(griffoRecords).set({ data: { ...old.data, ...body.data.data }, updatedAt: new Date() }).where(eq(griffoRecords.id, old.id)).returning();
    await tx.insert(griffoAudit).values({ action: "edição", resource, recordId: updated.id, actor: req.griffoUser!.id });
    return updated;
  });
  if (!row) { res.status(404).json({ error: "Registro não encontrado." }); return; }
  res.json(UpdateRecordResponse.parse(recordJson(row)));
});

router.delete("/griffo/records/:resource/:id", async (req: AuthedRequest, res): Promise<void> => {
  const params = DeleteRecordParams.safeParse(req.params);
  const resource = getResource(params.data?.resource);
  if (!resource) { res.status(400).json({ error: "Módulo inválido." }); return; }
  if (!canWrite(req, res, resource)) return;
  const deleted = await db.transaction(async tx => {
    const [row] = await tx.delete(griffoRecords).where(and(eq(griffoRecords.id, params.data!.id), eq(griffoRecords.resource, resource))).returning();
    if (row) await tx.insert(griffoAudit).values({ action: "exclusão", resource, recordId: row.id, actor: req.griffoUser!.id });
    return row;
  });
  if (!deleted) { res.status(404).json({ error: "Registro não encontrado." }); return; }
  res.sendStatus(204);
});

async function operationalData() {
  const records = await db.select().from(griffoRecords);
  const of = (resource: ResourceName) => records.filter(r => r.resource === resource);
  const vehicles = of("vehicles"), contracts = of("contracts"), charges = of("charges"), maintenance = of("maintenance");
  const rented = vehicles.filter(v => text(v.data.status).toLowerCase() === "alugado").length;
  const inMaintenance = vehicles.filter(v => text(v.data.status).toLowerCase() === "manutenção").length;
  const available = vehicles.filter(v => text(v.data.status).toLowerCase() === "disponível").length;
  const activeContracts = contracts.filter(c => text(c.data.status).toLowerCase() === "ativo");
  const weeklyRevenue = activeContracts.reduce((s, c) => s + numeric(c.data.weeklyPrice), 0);
  const paid = charges.filter(c => text(c.data.status).toLowerCase() === "pago");
  const now = new Date();
  const monthlyRevenue = paid.filter(c => {
    const date = new Date(text(c.data.paidAt) || text(c.data.dueDate));
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).reduce((s,c) => s + numeric(c.data.amount), 0);
  const overdue = charges.filter(c => ["atrasado", "vencido"].includes(text(c.data.status).toLowerCase()))
    .reduce((s,c) => s + numeric(c.data.amount) + numeric(c.data.lateFee) + numeric(c.data.interest), 0);
  const costs = maintenance.reduce((s,m) => s + numeric(m.data.cost), 0);
  const margin = monthlyRevenue ? Math.round((monthlyRevenue - costs) / monthlyRevenue * 1000) / 10 : 0;
  const payback = vehicles.map(v => {
    const weekly = numeric(v.data.weeklyPrice);
    const totalCost = numeric(v.data.acquisitionCost) + maintenance.filter(m => Number(m.data.vehicleId) === v.id).reduce((sum,m) => sum + numeric(m.data.cost), 0);
    return { vehicle: text(v.data.plate) || text(v.data.model), months: weekly > 0 ? Math.round(totalCost / (weekly * 4.33) * 10) / 10 : 0 };
  });
  return { fleet: vehicles.length, rented, available, maintenance: inMaintenance,
    occupancy: vehicles.length ? Math.round(rented / vehicles.length * 1000) / 10 : 0,
    weeklyRevenue, monthlyRevenue, overdue,
    averageTicket: activeContracts.length ? Math.round(weeklyRevenue / activeContracts.length * 100) / 100 : 0,
    costs, margin, payback, records };
}

router.get("/griffo/dashboard", async (_req, res): Promise<void> => {
  const { records: _records, ...dashboard } = await operationalData();
  res.json(GetDashboardResponse.parse(dashboard));
});

router.get("/griffo/audit", async (_req, res): Promise<void> => {
  const entries = await db.select().from(griffoAudit).orderBy(desc(griffoAudit.at)).limit(100);
  res.json(ListAuditResponse.parse(entries.map(a => ({ ...a, at: a.at.toISOString() }))));
});

router.get("/griffo/insights", async (_req, res): Promise<void> => {
  const d = await operationalData();
  const alerts: string[] = [];
  if (d.overdue) alerts.push(`R$ ${d.overdue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} em cobranças atrasadas exigem acompanhamento.`);
  if (d.maintenance) alerts.push(`${d.maintenance} veículo(s) em manutenção; revise prazo de liberação.`);
  if (d.available) alerts.push(`${d.available} veículo(s) disponíveis; avalie ocupação e próximos contratos.`);
  const offline = d.records.filter(r => r.resource === "vehicles" && text(r.data.tracker).toLowerCase() === "offline").length;
  if (offline) alerts.push(`${offline} rastreador(es) marcados como offline nos dados de demonstração.`);
  if (!alerts.length) alerts.push("Nenhuma exceção evidente nos registros disponíveis.");
  res.json(GetInsightsResponse.parse({
    summary: `Resumo demonstrativo: ${d.rented} de ${d.fleet} veículos alugados, ocupação de ${d.occupancy}%, receita semanal contratada de R$ ${d.weeklyRevenue.toLocaleString("pt-BR")}.`,
    highlights: alerts, mode: "Análise por regras sobre dados de demonstração; IA ainda não conectada.",
  }));
});

export default router;