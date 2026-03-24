import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import RadioCard from '../components/ui/RadioCard';
import Textarea from '../components/ui/Textarea';
import Button from '../components/ui/Button';
import { useAppDispatch } from '../store/store';
import { nextStep, prevStep } from '../store/slices/wizardSlice';
import { useFetchModulesQuery, useSaveModulesMutation, useUpdateModulesMutation } from '../store/api/modulesApi';

const DEFAULT_MODULES = [
  { module_id: 1, module_name: 'QA Manager', is_enabled: false },
  { module_id: 2, module_name: 'Data segment Manager', is_enabled: false },
  { module_id: 3, module_name: 'Communication', is_enabled: false },
  { module_id: 4, module_name: 'Application Manager', is_enabled: false },
  { module_id: 5, module_name: 'Lead manager', is_enabled: false },
  { module_id: 6, module_name: 'Campaign Manager', is_enabled: false },
  { module_id: 7, module_name: 'Interview Manager', is_enabled: false },
  { module_id: 8, module_name: 'User Access Control', is_enabled: false },
  { module_id: 9, module_name: 'Reports & Analytics', is_enabled: false },
  { module_id: 10, module_name: 'Automation Manager', is_enabled: false },
  { module_id: 11, module_name: 'Template Manager', is_enabled: false },
  { module_id: 12, module_name: 'Offline Data', is_enabled: false },
  { module_id: 13, module_name: 'Resources', is_enabled: false },
];

interface FormValues {
  comment: string;
}

export default function Step3Modules() {
  const dispatch = useAppDispatch();
  const { data, isLoading } = useFetchModulesQuery();
  const [saveModules, { isLoading: saving }] = useSaveModulesMutation();
  const [updateModules] = useUpdateModulesMutation();
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const { register, handleSubmit, reset } = useForm<FormValues>({ defaultValues: { comment: '' } });

  // Use backend data if available, otherwise fallback to default modules
  const modules = data?.modules && data.modules.length > 0 ? data.modules : DEFAULT_MODULES;

  useEffect(() => {
    if (data) {
      setSelected(new Set(data.modules.filter((m) => m.is_enabled).map((m) => m.module_id)));
      reset({ comment: data.comment ?? '' });
    }
  }, [data, reset]);

  const toggle = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const payload = { selected_module_ids: Array.from(selected), comment: values.comment || null };
      const hasExisting = data?.modules.some((m) => m.is_enabled);
      if (hasExisting) {
        await updateModules(payload).unwrap();
      } else {
        await saveModules(payload).unwrap();
      }
      dispatch(nextStep());
    } catch { /* handled */ }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-text-secondary">Loading modules...</div>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-3xl">
      <section>
        <h3 className="text-base font-semibold text-text-primary mb-1">Modules and Subscriptions</h3>
        <p className="text-xs text-text-secondary mb-4">
          Please select all the modules which you want to subscribe by clicking on the corresponding boxes.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {modules.map((m) => (
            <RadioCard
              key={m.module_id}
              label={m.module_name}
              checked={selected.has(m.module_id)}
              onChange={() => toggle(m.module_id)}
            />
          ))}
        </div>
      </section>

      <Textarea label="Add Comments" registration={register('comment')} />

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => dispatch(prevStep())}>BACK</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'NEXT'}</Button>
      </div>
    </form>
  );
}