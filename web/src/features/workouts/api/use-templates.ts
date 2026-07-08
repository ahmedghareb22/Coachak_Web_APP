import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type {
  CreateTemplateInput,
  TemplateDetail,
  TemplateListResponse,
  UpdateTemplateInput,
} from './types';

export function useTemplates() {
  return useQuery({
    queryKey: ['workout-templates'],
    queryFn: () =>
      apiClient
        .get<TemplateListResponse>('/workout-templates')
        .then((r) => r.data),
  });
}

export function useTemplate(templateId: string) {
  return useQuery({
    queryKey: ['workout-templates', templateId],
    queryFn: () =>
      apiClient
        .get<TemplateDetail>(`/workout-templates/${templateId}`)
        .then((r) => r.data),
    enabled: Boolean(templateId),
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTemplateInput) =>
      apiClient
        .post<TemplateDetail>('/workout-templates', input)
        .then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-templates'] });
    },
  });
}

export function useUpdateTemplate(templateId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateTemplateInput) =>
      apiClient
        .patch<TemplateDetail>(`/workout-templates/${templateId}`, input)
        .then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-templates'] });
      queryClient.invalidateQueries({
        queryKey: ['workout-templates', templateId],
      });
    },
  });
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateId: string) =>
      apiClient
        .delete(`/workout-templates/${templateId}`)
        .then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-templates'] });
      queryClient.invalidateQueries({ queryKey: ['workout-schedule'] });
    },
  });
}
