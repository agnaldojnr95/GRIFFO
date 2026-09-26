import { useQueryClient } from '@tanstack/react-query';
import { useCreateRecord, useUpdateRecord, useDeleteRecord, getListRecordsQueryKey, getGetDashboardQueryKey, getListAuditQueryKey, getGetInsightsQueryKey } from '@workspace/api-client-react';
import type { Resource } from '@workspace/api-client-react';

export function useRecordActions(resource: Resource) {
  const client = useQueryClient();
  const refresh = () => {
    client.invalidateQueries({queryKey:getListRecordsQueryKey(resource)});
    client.invalidateQueries({queryKey:getGetDashboardQueryKey()});
    client.invalidateQueries({queryKey:getListAuditQueryKey()});
    client.invalidateQueries({queryKey:getGetInsightsQueryKey()});
  };
  const create = useCreateRecord({mutation:{onSuccess:refresh}});
  const update = useUpdateRecord({mutation:{onSuccess:refresh}});
  const remove = useDeleteRecord({mutation:{onSuccess:refresh}});
  return {create,update,remove};
}