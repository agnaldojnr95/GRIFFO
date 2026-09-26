#!/usr/bin/env node
import pg from "pg";

const { Pool } = pg;
const seedRecords = 
[
  {
    "id": 1,
    "resource": "vehicles",
    "data": {
      "vin": "DEMOCHASSI00000001",
      "year": 2024,
      "model": "BYD Dolphin Mini",
      "plate": "GFF-2A01",
      "status": "disponível",
      "battery": 42,
      "tracker": "online",
      "geofence": "Normal · demonstrativo",
      "ignition": "desligada",
      "location": "Pinheiros, São Paulo",
      "odometer": 12000,
      "insurance": "Seguro ativo · demonstração",
      "weeklyPrice": 790,
      "lastPosition": "Posição ilustrativa · sem GPS conectado",
      "registration": "Regular · demonstração",
      "acquisitionCost": 82500
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:52.310795+00:00",
    "updatedAt": "2026-09-26T19:05:52.310795+00:00"
  },
  {
    "id": 2,
    "resource": "vehicles",
    "data": {
      "vin": "DEMOCHASSI00000002",
      "year": 2025,
      "model": "BYD Dolphin Mini",
      "plate": "GFF-2A02",
      "status": "alugado",
      "battery": 74,
      "tracker": "online",
      "geofence": "Normal · demonstrativo",
      "ignition": "ligada",
      "location": "Vila Mariana, São Paulo",
      "odometer": 15870,
      "insurance": "Seguro ativo · demonstração",
      "weeklyPrice": 815,
      "lastPosition": "Posição ilustrativa · sem GPS conectado",
      "registration": "Regular · demonstração",
      "acquisitionCost": 82500
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:52.310795+00:00",
    "updatedAt": "2026-09-26T19:05:52.310795+00:00"
  },
  {
    "id": 3,
    "resource": "vehicles",
    "data": {
      "vin": "DEMOCHASSI00000003",
      "year": 2024,
      "model": "BYD Dolphin",
      "plate": "GFF-2A03",
      "status": "alugado",
      "battery": 61,
      "tracker": "online",
      "geofence": "Normal · demonstrativo",
      "ignition": "desligada",
      "location": "Moema, São Paulo",
      "odometer": 19740,
      "insurance": "Seguro ativo · demonstração",
      "weeklyPrice": 840,
      "lastPosition": "Posição ilustrativa · sem GPS conectado",
      "registration": "Regular · demonstração",
      "acquisitionCost": 129800
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:52.310795+00:00",
    "updatedAt": "2026-09-26T19:05:52.310795+00:00"
  },
  {
    "id": 4,
    "resource": "vehicles",
    "data": {
      "vin": "DEMOCHASSI00000004",
      "year": 2025,
      "model": "GWM Ora 03",
      "plate": "GFF-2A04",
      "status": "alugado",
      "battery": 87,
      "tracker": "online",
      "geofence": "Normal · demonstrativo",
      "ignition": "ligada",
      "location": "Santo Amaro, São Paulo",
      "odometer": 23610,
      "insurance": "Seguro ativo · demonstração",
      "weeklyPrice": 865,
      "lastPosition": "Posição ilustrativa · sem GPS conectado",
      "registration": "Regular · demonstração",
      "acquisitionCost": 142000
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:52.310795+00:00",
    "updatedAt": "2026-09-26T19:05:52.310795+00:00"
  },
  {
    "id": 5,
    "resource": "vehicles",
    "data": {
      "vin": "DEMOCHASSI00000005",
      "year": 2024,
      "model": "BYD Dolphin Mini",
      "plate": "GFF-2A05",
      "status": "disponível",
      "battery": 92,
      "tracker": "online",
      "geofence": "Normal · demonstrativo",
      "ignition": "desligada",
      "location": "Pinheiros, São Paulo",
      "odometer": 27480,
      "insurance": "Seguro ativo · demonstração",
      "weeklyPrice": 890,
      "lastPosition": "Posição ilustrativa · sem GPS conectado",
      "registration": "Regular · demonstração",
      "acquisitionCost": 82500
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:52.310795+00:00",
    "updatedAt": "2026-09-26T19:05:52.310795+00:00"
  },
  {
    "id": 6,
    "resource": "vehicles",
    "data": {
      "vin": "DEMOCHASSI00000006",
      "year": 2025,
      "model": "Renault Kwid E-Tech",
      "plate": "GFF-2A06",
      "status": "manutenção",
      "battery": 34,
      "tracker": "offline",
      "geofence": "Normal · demonstrativo",
      "ignition": "ligada",
      "location": "Vila Mariana, São Paulo",
      "odometer": 31350,
      "insurance": "Seguro ativo · demonstração",
      "weeklyPrice": 915,
      "lastPosition": "Posição ilustrativa · sem GPS conectado",
      "registration": "Regular · demonstração",
      "acquisitionCost": 77500
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:52.310795+00:00",
    "updatedAt": "2026-09-26T19:05:52.310795+00:00"
  },
  {
    "id": 7,
    "resource": "vehicles",
    "data": {
      "vin": "DEMOCHASSI00000007",
      "year": 2024,
      "model": "BYD Dolphin",
      "plate": "GFF-2A07",
      "status": "alugado",
      "battery": 58,
      "tracker": "online",
      "geofence": "Normal · demonstrativo",
      "ignition": "desligada",
      "location": "Moema, São Paulo",
      "odometer": 35220,
      "insurance": "Seguro ativo · demonstração",
      "weeklyPrice": 940,
      "lastPosition": "Posição ilustrativa · sem GPS conectado",
      "registration": "Regular · demonstração",
      "acquisitionCost": 129800
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:52.310795+00:00",
    "updatedAt": "2026-09-26T19:05:52.310795+00:00"
  },
  {
    "id": 8,
    "resource": "vehicles",
    "data": {
      "vin": "DEMOCHASSI00000008",
      "year": 2025,
      "model": "GWM Ora 03",
      "plate": "GFF-2A08",
      "status": "alugado",
      "battery": 69,
      "tracker": "online",
      "geofence": "Normal · demonstrativo",
      "ignition": "ligada",
      "location": "Santo Amaro, São Paulo",
      "odometer": 39090,
      "insurance": "Seguro ativo · demonstração",
      "weeklyPrice": 965,
      "lastPosition": "Posição ilustrativa · sem GPS conectado",
      "registration": "Regular · demonstração",
      "acquisitionCost": 142000
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:52.310795+00:00",
    "updatedAt": "2026-09-26T19:05:52.310795+00:00"
  },
  {
    "id": 9,
    "resource": "vehicles",
    "data": {
      "vin": "DEMOCHASSI00000009",
      "year": 2024,
      "model": "BYD Dolphin Mini",
      "plate": "GFF-2A09",
      "status": "disponível",
      "battery": 96,
      "tracker": "online",
      "geofence": "Normal · demonstrativo",
      "ignition": "desligada",
      "location": "Pinheiros, São Paulo",
      "odometer": 42960,
      "insurance": "Seguro ativo · demonstração",
      "weeklyPrice": 990,
      "lastPosition": "Posição ilustrativa · sem GPS conectado",
      "registration": "Regular · demonstração",
      "acquisitionCost": 82500
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:52.310795+00:00",
    "updatedAt": "2026-09-26T19:05:52.310795+00:00"
  },
  {
    "id": 10,
    "resource": "vehicles",
    "data": {
      "vin": "DEMOCHASSI00000010",
      "year": 2025,
      "model": "Renault Kwid E-Tech",
      "plate": "GFF-2A10",
      "status": "alugado",
      "battery": 76,
      "tracker": "online",
      "geofence": "Normal · demonstrativo",
      "ignition": "ligada",
      "location": "Vila Mariana, São Paulo",
      "odometer": 46830,
      "insurance": "Seguro ativo · demonstração",
      "weeklyPrice": 1015,
      "lastPosition": "Posição ilustrativa · sem GPS conectado",
      "registration": "Regular · demonstração",
      "acquisitionCost": 77500
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:52.310795+00:00",
    "updatedAt": "2026-09-26T19:05:52.310795+00:00"
  },
  {
    "id": 11,
    "resource": "customers",
    "data": {
      "cnh": "CNH-DEMO-1001",
      "cpf": "000.000.001-00",
      "name": "Mariana Oliveira",
      "email": "motorista1@example.com",
      "phone": "(11) 90000-0000",
      "score": 780,
      "uberId": "UBER-DEMO-1",
      "address": "São Paulo, SP · endereço demonstrativo",
      "deposit": 1500,
      "cnhExpiry": "2028-12-31",
      "ninetyNineId": "99-DEMO-1",
      "reviewStatus": "aprovado"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:54.134762+00:00",
    "updatedAt": "2026-09-26T19:05:54.134762+00:00"
  },
  {
    "id": 12,
    "resource": "customers",
    "data": {
      "cnh": "CNH-DEMO-1002",
      "cpf": "000.000.002-00",
      "name": "Lucas Ferreira",
      "email": "motorista2@example.com",
      "phone": "(11) 90000-0001",
      "score": 745,
      "uberId": "UBER-DEMO-2",
      "address": "São Paulo, SP · endereço demonstrativo",
      "deposit": 1500,
      "cnhExpiry": "2028-12-31",
      "ninetyNineId": "99-DEMO-2",
      "reviewStatus": "aprovado"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:54.134762+00:00",
    "updatedAt": "2026-09-26T19:05:54.134762+00:00"
  },
  {
    "id": 13,
    "resource": "customers",
    "data": {
      "cnh": "CNH-DEMO-1003",
      "cpf": "000.000.003-00",
      "name": "André Costa",
      "email": "motorista3@example.com",
      "phone": "(11) 90000-0002",
      "score": 710,
      "uberId": "UBER-DEMO-3",
      "address": "São Paulo, SP · endereço demonstrativo",
      "deposit": 1500,
      "cnhExpiry": "2028-12-31",
      "ninetyNineId": "99-DEMO-3",
      "reviewStatus": "aprovado"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:54.134762+00:00",
    "updatedAt": "2026-09-26T19:05:54.134762+00:00"
  },
  {
    "id": 14,
    "resource": "customers",
    "data": {
      "cnh": "CNH-DEMO-1004",
      "cpf": "000.000.004-00",
      "name": "Fernanda Ribeiro",
      "email": "motorista4@example.com",
      "phone": "(11) 90000-0003",
      "score": 675,
      "uberId": "UBER-DEMO-4",
      "address": "São Paulo, SP · endereço demonstrativo",
      "deposit": 1500,
      "cnhExpiry": "2028-12-31",
      "ninetyNineId": "99-DEMO-4",
      "reviewStatus": "aprovado"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:54.134762+00:00",
    "updatedAt": "2026-09-26T19:05:54.134762+00:00"
  },
  {
    "id": 15,
    "resource": "customers",
    "data": {
      "cnh": "CNH-DEMO-1005",
      "cpf": "000.000.005-00",
      "name": "Rafael Almeida",
      "email": "motorista5@example.com",
      "phone": "(11) 90000-0004",
      "score": 640,
      "uberId": "UBER-DEMO-5",
      "address": "São Paulo, SP · endereço demonstrativo",
      "deposit": 1500,
      "cnhExpiry": "2028-12-31",
      "ninetyNineId": "99-DEMO-5",
      "reviewStatus": "em análise"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:54.134762+00:00",
    "updatedAt": "2026-09-26T19:05:54.134762+00:00"
  },
  {
    "id": 16,
    "resource": "customers",
    "data": {
      "cnh": "CNH-DEMO-1006",
      "cpf": "000.000.006-00",
      "name": "Camila Santos",
      "email": "motorista6@example.com",
      "phone": "(11) 90000-0005",
      "score": 605,
      "uberId": "UBER-DEMO-6",
      "address": "São Paulo, SP · endereço demonstrativo",
      "deposit": 1500,
      "cnhExpiry": "2028-12-31",
      "ninetyNineId": "99-DEMO-6",
      "reviewStatus": "aprovado"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:05:54.134762+00:00",
    "updatedAt": "2026-09-26T19:05:54.134762+00:00"
  },
  {
    "id": 17,
    "resource": "contracts",
    "data": {
      "dueDay": 1,
      "photos": [],
      "status": "ativo",
      "deposit": 1500,
      "endDate": "2026-11-20",
      "startDate": "2026-08-22",
      "vehicleId": 2,
      "customerId": 11,
      "kmAllowance": 1400,
      "weeklyPrice": 815,
      "documentNote": "Documentos demonstrativos, não assinados",
      "returnChecklist": "Pendente",
      "signatureStatus": "pendente",
      "deliveryChecklist": "Entregue · vistoria demonstrativa"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:04.966718+00:00",
    "updatedAt": "2026-09-26T19:06:04.966718+00:00"
  },
  {
    "id": 18,
    "resource": "contracts",
    "data": {
      "dueDay": 2,
      "photos": [],
      "status": "ativo",
      "deposit": 1500,
      "endDate": "2026-11-23",
      "startDate": "2026-08-25",
      "vehicleId": 3,
      "customerId": 12,
      "kmAllowance": 1400,
      "weeklyPrice": 860,
      "documentNote": "Documentos demonstrativos, não assinados",
      "returnChecklist": "Pendente",
      "signatureStatus": "pendente",
      "deliveryChecklist": "Entregue · vistoria demonstrativa"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:04.966718+00:00",
    "updatedAt": "2026-09-26T19:06:04.966718+00:00"
  },
  {
    "id": 19,
    "resource": "contracts",
    "data": {
      "dueDay": 3,
      "photos": [],
      "status": "ativo",
      "deposit": 1500,
      "endDate": "2026-11-26",
      "startDate": "2026-08-28",
      "vehicleId": 4,
      "customerId": 13,
      "kmAllowance": 1400,
      "weeklyPrice": 905,
      "documentNote": "Documentos demonstrativos, não assinados",
      "returnChecklist": "Pendente",
      "signatureStatus": "pendente",
      "deliveryChecklist": "Entregue · vistoria demonstrativa"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:04.966718+00:00",
    "updatedAt": "2026-09-26T19:06:04.966718+00:00"
  },
  {
    "id": 20,
    "resource": "contracts",
    "data": {
      "dueDay": 4,
      "photos": [],
      "status": "ativo",
      "deposit": 1500,
      "endDate": "2026-11-29",
      "startDate": "2026-08-31",
      "vehicleId": 7,
      "customerId": 14,
      "kmAllowance": 1400,
      "weeklyPrice": 950,
      "documentNote": "Documentos demonstrativos, não assinados",
      "returnChecklist": "Pendente",
      "signatureStatus": "pendente",
      "deliveryChecklist": "Entregue · vistoria demonstrativa"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:04.966718+00:00",
    "updatedAt": "2026-09-26T19:06:04.966718+00:00"
  },
  {
    "id": 21,
    "resource": "contracts",
    "data": {
      "dueDay": 5,
      "photos": [],
      "status": "ativo",
      "deposit": 1500,
      "endDate": "2026-12-02",
      "startDate": "2026-09-03",
      "vehicleId": 8,
      "customerId": 15,
      "kmAllowance": 1400,
      "weeklyPrice": 995,
      "documentNote": "Documentos demonstrativos, não assinados",
      "returnChecklist": "Pendente",
      "signatureStatus": "pendente",
      "deliveryChecklist": "Entregue · vistoria demonstrativa"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:04.966718+00:00",
    "updatedAt": "2026-09-26T19:06:04.966718+00:00"
  },
  {
    "id": 22,
    "resource": "contracts",
    "data": {
      "dueDay": 1,
      "photos": [],
      "status": "ativo",
      "deposit": 1500,
      "endDate": "2026-12-05",
      "startDate": "2026-09-06",
      "vehicleId": 10,
      "customerId": 16,
      "kmAllowance": 1400,
      "weeklyPrice": 1040,
      "documentNote": "Documentos demonstrativos, não assinados",
      "returnChecklist": "Pendente",
      "signatureStatus": "pendente",
      "deliveryChecklist": "Entregue · vistoria demonstrativa"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:04.966718+00:00",
    "updatedAt": "2026-09-26T19:06:04.966718+00:00"
  },
  {
    "id": 23,
    "resource": "charges",
    "data": {
      "amount": 815,
      "method": "Pix",
      "paidAt": "2026-09-24",
      "status": "pago",
      "dueDate": "2026-09-29",
      "lateFee": 0,
      "interest": 0,
      "contractId": 17,
      "collectionStage": "Não iniciada"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:16.826957+00:00",
    "updatedAt": "2026-09-26T19:06:16.826957+00:00"
  },
  {
    "id": 24,
    "resource": "charges",
    "data": {
      "amount": 860,
      "method": "boleto",
      "paidAt": "",
      "status": "atrasado",
      "dueDate": "2026-09-17",
      "lateFee": 25,
      "interest": 8,
      "contractId": 18,
      "collectionStage": "Contato inicial"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:16.826957+00:00",
    "updatedAt": "2026-09-26T19:06:16.826957+00:00"
  },
  {
    "id": 25,
    "resource": "charges",
    "data": {
      "amount": 905,
      "method": "cartão",
      "paidAt": "2026-09-24",
      "status": "pago",
      "dueDate": "2026-10-01",
      "lateFee": 0,
      "interest": 0,
      "contractId": 19,
      "collectionStage": "Não iniciada"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:16.826957+00:00",
    "updatedAt": "2026-09-26T19:06:16.826957+00:00"
  },
  {
    "id": 26,
    "resource": "charges",
    "data": {
      "amount": 950,
      "method": "Pix",
      "paidAt": "",
      "status": "pendente",
      "dueDate": "2026-10-02",
      "lateFee": 0,
      "interest": 0,
      "contractId": 20,
      "collectionStage": "Não iniciada"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:16.826957+00:00",
    "updatedAt": "2026-09-26T19:06:16.826957+00:00"
  },
  {
    "id": 27,
    "resource": "charges",
    "data": {
      "amount": 995,
      "method": "boleto",
      "paidAt": "",
      "status": "atrasado",
      "dueDate": "2026-09-23",
      "lateFee": 0,
      "interest": 0,
      "contractId": 21,
      "collectionStage": "Lembrete"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:16.826957+00:00",
    "updatedAt": "2026-09-26T19:06:16.826957+00:00"
  },
  {
    "id": 28,
    "resource": "charges",
    "data": {
      "amount": 1040,
      "method": "cartão",
      "paidAt": "",
      "status": "pendente",
      "dueDate": "2026-10-04",
      "lateFee": 0,
      "interest": 0,
      "contractId": 22,
      "collectionStage": "Não iniciada"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:16.826957+00:00",
    "updatedAt": "2026-09-26T19:06:16.826957+00:00"
  },
  {
    "id": 29,
    "resource": "maintenance",
    "data": {
      "cost": 780,
      "shop": "Oficina parceira · demonstração",
      "type": "corretiva",
      "notes": "Diagnóstico de autonomia pendente",
      "budget": 2200,
      "status": "em andamento",
      "category": "Bateria",
      "vehicleId": 6,
      "scheduledDate": "2026-09-27"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:17.007157+00:00",
    "updatedAt": "2026-09-26T19:06:17.007157+00:00"
  },
  {
    "id": 30,
    "resource": "maintenance",
    "data": {
      "cost": 0,
      "shop": "Oficina parceira · demonstração",
      "type": "preventiva",
      "notes": "Revisão periódica",
      "budget": 450,
      "status": "agendada",
      "category": "Revisão",
      "vehicleId": 3,
      "scheduledDate": "2026-10-02"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:17.007157+00:00",
    "updatedAt": "2026-09-26T19:06:17.007157+00:00"
  },
  {
    "id": 31,
    "resource": "fines",
    "data": {
      "date": "2026-09-14",
      "amount": 195.23,
      "status": "pendente",
      "vehicleId": 3,
      "customerId": 12,
      "description": "Excesso de velocidade · exemplo"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:17.194561+00:00",
    "updatedAt": "2026-09-26T19:06:17.194561+00:00"
  },
  {
    "id": 32,
    "resource": "fines",
    "data": {
      "date": "2026-09-02",
      "amount": 130.16,
      "status": "em análise",
      "vehicleId": 8,
      "customerId": 15,
      "description": "Estacionamento irregular · exemplo"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:17.194561+00:00",
    "updatedAt": "2026-09-26T19:06:17.194561+00:00"
  },
  {
    "id": 33,
    "resource": "tasks",
    "data": {
      "kind": "Cobrança",
      "title": "Cobrar parcela em atraso de Lucas",
      "status": "aberta",
      "dueDate": "2026-09-26",
      "assignee": "Financeiro",
      "priority": "alta"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:17.302217+00:00",
    "updatedAt": "2026-09-26T19:06:17.302217+00:00"
  },
  {
    "id": 34,
    "resource": "tasks",
    "data": {
      "kind": "Manutenção",
      "title": "Acompanhar diagnóstico da bateria",
      "status": "aberta",
      "dueDate": "2026-09-27",
      "assignee": "Operações",
      "priority": "alta"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:17.302217+00:00",
    "updatedAt": "2026-09-26T19:06:17.302217+00:00"
  },
  {
    "id": 35,
    "resource": "tasks",
    "data": {
      "kind": "Cadastro",
      "title": "Revisar análise cadastral de Rafael",
      "status": "aberta",
      "dueDate": "2026-09-28",
      "assignee": "Atendimento",
      "priority": "média"
    },
    "demo": true,
    "createdAt": "2026-09-26T19:06:17.302217+00:00",
    "updatedAt": "2026-09-26T19:06:17.302217+00:00"
  }
];

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required; set it to the intended external PostgreSQL database.");
}

function validateSeed() {
  const ids = new Set(seedRecords.map(record => record.id));
  const byResource = resource => new Set(seedRecords.filter(record => record.resource === resource).map(record => record.id));
  const vehicles = byResource("vehicles");
  const customers = byResource("customers");
  const contracts = byResource("contracts");
  if (seedRecords.length !== 35 || seedRecords.some(record => !record.demo || !Number.isInteger(record.id)) || ids.size !== seedRecords.length) {
    throw new Error("Bundled demo records failed validation.");
  }
  const requireReference = (record, key, allowed) => {
    const value = record.data[key];
    if (!Number.isInteger(value) || !allowed.has(value)) throw new Error(`Demo record ${record.id} has an invalid ${key} reference.`);
  };
  for (const record of seedRecords) {
    if (record.resource === "contracts") { requireReference(record, "vehicleId", vehicles); requireReference(record, "customerId", customers); }
    if (record.resource === "charges") requireReference(record, "contractId", contracts);
    if (record.resource === "maintenance") requireReference(record, "vehicleId", vehicles);
    if (record.resource === "fines") { requireReference(record, "vehicleId", vehicles); requireReference(record, "customerId", customers); }
  }
}

async function main() {
  validateSeed();
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  let client;
  try {
    client = await pool.connect();
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(3744322)");
    const { rows } = await client.query(`
      SELECT
        (SELECT count(*)::int FROM griffo_records) AS records,
        (SELECT count(*)::int FROM griffo_audit) AS audit,
        (SELECT count(*)::int FROM griffo_users) AS users
    `);
    const counts = rows[0];
    if (counts.records || counts.audit || counts.users) {
      throw new Error(`Refusing to seed a nonempty Griffo database (records=${counts.records}, audit=${counts.audit}, users=${counts.users}). Nothing was changed.`);
    }
    for (const record of seedRecords) {
      await client.query(
        "INSERT INTO griffo_records (id, resource, data, demo, created_at, updated_at) VALUES ($1, $2, $3::jsonb, $4, $5, $6)",
        [record.id, record.resource, JSON.stringify(record.data), record.demo, record.createdAt, record.updatedAt],
      );
    }
    await client.query("SELECT setval(pg_get_serial_sequence('griffo_records', 'id'), (SELECT MAX(id) FROM griffo_records), true)");
    await client.query("COMMIT");
    process.stdout.write(`Seeded ${seedRecords.length} demo records with original IDs. No users or audit entries were added.\n`);
  } catch (error) {
    if (client) await client.query("ROLLBACK").catch(() => {});
    const message = error instanceof Error ? error.message : "Unknown error";
    process.stderr.write(`Demo seed failed: ${message}\n`);
    process.exitCode = 1;
  } finally {
    client?.release();
    await pool.end();
  }
}

await main();
