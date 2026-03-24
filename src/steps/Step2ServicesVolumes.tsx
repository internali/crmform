import { useEffect, useRef, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import NumberInput from '../components/ui/NumberInput';
import TextInput from '../components/ui/TextInput';
import SelectDropdown from '../components/ui/SelectDropdown';
import ToggleSwitch from '../components/ui/ToggleSwitch';
import Button from '../components/ui/Button';
import { useAppDispatch, useAppSelector } from '../store/store';
import { nextStep, prevStep } from '../store/slices/wizardSlice';
import { addCrmDoc, removeCrmDoc, getCrmFile } from '../store/slices/pendingFilesSlice';
import { useFetchTentativeCountsQuery, useSaveTentativeCountsMutation } from '../store/api/tentativeCountsApi';
import { useFetchIntegrationsQuery, useSaveIntegrationsMutation } from '../store/api/integrationsApi';
import { useFetchCrmInfoQuery, useSaveCrmInfoMutation } from '../store/api/crmInfoApi';
import { useFetchCrmDocumentsQuery, useUploadCrmDocumentMutation, useDeleteCrmDocumentMutation } from '../store/api/crmDocumentsApi';

const DEFAULT_CRM_DOCS = [
  { document_type_id: 1, name: 'Previous year lead dump', file_path: null },
  { document_type_id: 2, name: 'Sample Report 1', file_path: null },
  { document_type_id: 3, name: 'Sample Report 2', file_path: null },
  { document_type_id: 4, name: 'Add Miscellaneous', file_path: null },
];

interface FormValues {
  lead_intake: number;
  application_count: number;
  raw_data_count: number;
  crm_count: number;
  widget_count: number;
  integrations: {
    integration_id: number;
    name: string;
    is_enabled: boolean;
    config: Record<string, string>;
  }[];
  using_crm: boolean;
  crm_name: string;
  want_data_migration: boolean;
  previous_crm_name: string;
}

export default function Step2ServicesVolumes() {
  const dispatch = useAppDispatch();
  const pendingCrmDocs = useAppSelector((s) => s.pendingFiles.crmDocs);
  const { data: counts } = useFetchTentativeCountsQuery();
  const { data: integrationsData } = useFetchIntegrationsQuery();
  const { data: crmInfo } = useFetchCrmInfoQuery();
  const { data: crmDocs } = useFetchCrmDocumentsQuery();
  const [saveCounts, { isLoading: savingCounts }] = useSaveTentativeCountsMutation();
  const [saveIntegrations, { isLoading: savingIntegrations }] = useSaveIntegrationsMutation();
  const [saveCrmInfo, { isLoading: savingCrm }] = useSaveCrmInfoMutation();
  const [uploadCrmDocument, { isLoading: uploadingDoc }] = useUploadCrmDocumentMutation();
  const [deleteCrmDocument] = useDeleteCrmDocumentMutation();

  const { register, handleSubmit, control, reset, watch } = useForm<FormValues>({
    defaultValues: {
      lead_intake: 0,
      application_count: 0,
      raw_data_count: 0,
      crm_count: 0,
      widget_count: 0,
      integrations: [],
      using_crm: false,
      crm_name: '',
      want_data_migration: false,
      previous_crm_name: '',
    },
  });

  useEffect(() => {
    const integrations = integrationsData?.integrations?.map((i) => ({
      integration_id: i.integration_id,
      name: i.name,
      is_enabled: i.is_enabled,
      config: (i.config ?? {}) as Record<string, string>,
    })) ?? [];

    reset({
      lead_intake: counts?.lead_intake ?? 0,
      application_count: counts?.application_count ?? 0,
      raw_data_count: counts?.raw_data_count ?? 0,
      crm_count: counts?.crm_count ?? 0,
      widget_count: counts?.widget_count ?? 0,
      integrations,
      using_crm: crmInfo?.using_crm ?? false,
      crm_name: crmInfo?.crm_name ?? '',
      want_data_migration: crmInfo?.want_data_migration ?? false,
      previous_crm_name: crmInfo?.previous_crm_name ?? '',
    });
  }, [counts, integrationsData, crmInfo, reset]);

  const watchedIntegrations = watch('integrations');
  const usingCrm = watch('using_crm');
  const wantMigration = watch('want_data_migration');

  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const handleFileSelect = useCallback((docTypeId: number, file: File) => {
    dispatch(addCrmDoc({ docTypeId, file }));
  }, [dispatch]);

  const handleFileRemove = useCallback(async (docTypeId: number) => {
    // Remove from pending files (if any)
    dispatch(removeCrmDoc(docTypeId));

    // Check if there is an existing file on the server and delete it
    const existingDoc = crmDocs?.documents?.find((d) => d.document_type_id === docTypeId);
    if (existingDoc && existingDoc.file_path) {
      try {
        await deleteCrmDocument(docTypeId).unwrap();
      } catch (err) {
        console.error(`Failed to delete document ${docTypeId}:`, err);
      }
    }

    // Reset the file input so the same file can be re-selected
    const input = fileInputRefs.current[docTypeId];
    if (input) input.value = '';
  }, [dispatch, crmDocs, deleteCrmDocument]);

  const onSubmit = async (data: FormValues) => {
    try {
      await saveCounts({
        lead_intake: Number(data.lead_intake),
        application_count: Number(data.application_count),
        raw_data_count: Number(data.raw_data_count),
        crm_count: Number(data.crm_count),
        widget_count: Number(data.widget_count),
      }).unwrap();

      if (data.integrations.length > 0) {
        await saveIntegrations(
          data.integrations.map((i) => ({
            integration_id: i.integration_id,
            is_enabled: i.is_enabled,
            config: i.config,
          })),
        ).unwrap()
      }

      await saveCrmInfo({
        using_crm: data.using_crm,
        crm_name: data.using_crm ? data.crm_name || null : null,
        want_data_migration: data.want_data_migration || false,
        previous_crm_name: data.want_data_migration ? data.crm_name || null : null,
      }).unwrap();

      // Upload all pending CRM documents to the DB
      const pendingDocIds = Object.keys(pendingCrmDocs).map(Number);
      for (const docTypeId of pendingDocIds) {
        const file = getCrmFile(docTypeId);
        if (file) {
          await uploadCrmDocument({ document_type_id: docTypeId, file }).unwrap();
          dispatch(removeCrmDoc(docTypeId));
        }
      }

      dispatch(nextStep());
    } catch (err) {
      console.error('Step 2 save error:', err);
    }
  };

  const isSaving = savingCounts || savingIntegrations || savingCrm || uploadingDoc;

  const docList = crmDocs?.documents && crmDocs.documents.length > 0
    ? crmDocs.documents
    : DEFAULT_CRM_DOCS;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-3xl">
      {/* Tentative Counts*/}
      <section>
        <h3 className="text-base font-semibold text-text-primary mb-1">Services and Volumes (Tentative Annually)</h3>
        <p className="text-xs text-text-secondary mb-4">
          Please mention tentative count of annual communication releases. This is just an estimate &amp; can be increased or decreased as per your requirements.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <NumberInput label="Lead Intake" registration={register('lead_intake', { valueAsNumber: true })} />
          <NumberInput label="Application Count" registration={register('application_count', { valueAsNumber: true })} />
          <NumberInput label="Raw Data Count" registration={register('raw_data_count', { valueAsNumber: true })} />
          <NumberInput label="CRM (Profile count)" registration={register('crm_count', { valueAsNumber: true })} />
          <NumberInput label="Widgets (Lead Generation form) Count" registration={register('widget_count', { valueAsNumber: true })} />
        </div>
      </section>

      {/* Integrations */}
      {watchedIntegrations.map((integration, idx) => (
        <section key={integration.integration_id} className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-text-primary">
              {integration.name?.toLowerCase() === 'telephony'
                ? 'Do you need Telephony Integration?'
                : /gd\/?pi/i.test(integration.name ?? '')
                  ? 'Is GD/PI part of process?'
                  : integration.name?.toLowerCase().includes('sms')
                    ? 'Do you want Text Message (SMS) Integration'
                    : /third party integration/i.test(integration.name ?? '')
                      ? 'Do you want any other 3rd party Integration (Please notify the name)'
                      : `Do you want ${integration.name} Integration`}
            </h3>
            <Controller
              control={control}
              name={`integrations.${idx}.is_enabled`}
              render={({ field }) => (
                <ToggleSwitch checked={field.value} onChange={field.onChange} />
              )}
            />
          </div>

          {watchedIntegrations[idx]?.is_enabled && !/gd\/?pi/i.test(integration.name ?? '') && (
            <div className="pl-4 border-l-2 border-primary/30 space-y-3">
              <TextInput
                label={
                  integration.name?.toLowerCase() === 'telephony'
                    ? 'Please tell the details of current telephony system'
                    : /third party integration/i.test(integration.name ?? '')
                      ? 'Add Names here'
                      : `Please Mention the Count of ${integration.name}`
                }
                registration={register(`integrations.${idx}.config.count`)}
              />
              {integration.name?.toLowerCase().includes('sms') && (
                <>
                  <SelectDropdown
                    label="Do you have dlt setup?"
                    options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]}
                    placeholder="Select"
                    registration={register(`integrations.${idx}.config.dlt_setup`)}
                  />
                  {watchedIntegrations[idx]?.config?.dlt_setup === 'yes' && (
                    <div className="grid grid-cols-2 gap-4">
                      <TextInput label="Enter Sender ID" registration={register(`integrations.${idx}.config.sender_id`)} />
                      <TextInput label="Enter DLT ID" registration={register(`integrations.${idx}.config.dlt_id`)} />
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      ))}

      {/* CRM Info */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-text-primary">Are you already currently using any CRM?</h3>
          <Controller
            control={control}
            name="using_crm"
            render={({ field }) => (
              <ToggleSwitch checked={field.value} onChange={field.onChange} />
            )}
          />
        </div>

        {usingCrm && (
          <>
            <div className="pl-4 border-l-2 border-primary/30">
              <TextInput label="Please mention the name of the CRM" registration={register('crm_name')} />
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text-primary">Do you want the old data to be moved to our CRM</h3>
              <Controller
                control={control}
                name="want_data_migration"
                render={({ field }) => (
                  <ToggleSwitch checked={field.value} onChange={field.onChange} />
                )}
              />
            </div>

            {wantMigration && (
              <>
                {/* CRM Document Uploads */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                  {docList.map((doc) => {
                    const pending = pendingCrmDocs[doc.document_type_id];
                    const alreadyUploaded = !!doc.file_path;
                    const hasFile = !!pending || alreadyUploaded;

                    return (
                      <div
                        key={doc.document_type_id}
                        className="flex flex-col items-center gap-3 rounded-xl border border-border bg-white p-5 text-center shadow-sm"
                      >
                        <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
                        </svg>
                        <span className="text-xs font-medium text-text-primary leading-tight">{doc.name}</span>

                        {hasFile ? (
                          <div className="flex flex-col items-center gap-1.5">
                            <span className="text-[10px] text-green-600 font-medium truncate max-w-[140px]">
                              {pending ? pending.fileName : 'Uploaded'}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleFileRemove(doc.document_type_id)}
                              className="px-3 py-1 text-[11px] font-semibold text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <>
                            <input
                              type="file"
                              className="hidden"
                              ref={(el) => { fileInputRefs.current[doc.document_type_id] = el; }}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileSelect(doc.document_type_id, file);
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => fileInputRefs.current[doc.document_type_id]?.click()}
                              className="px-3 py-1.5 text-[11px] font-semibold text-white bg-emerald-500 rounded-md hover:bg-emerald-600 transition-colors"
                            >
                              Upload The Documents
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </section>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => dispatch(prevStep())}>BACK</Button>
        <Button type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : 'NEXT'}</Button>
      </div>
    </form>
  );
}
