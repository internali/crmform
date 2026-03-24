import { useEffect, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod/v4';
import { zodResolver } from '@hookform/resolvers/zod';
import TextInput from '../components/ui/TextInput';
import Button from '../components/ui/Button';
import { useAppDispatch, useAppSelector } from '../store/store';
import { nextStep, prevStep } from '../store/slices/wizardSlice';
import { addOnboardingDoc, removeOnboardingDoc, clearAll, getAllCrmFiles, getAllOnboardingFiles } from '../store/slices/pendingFilesSlice';
import { useFetchDomainQuery, useSaveDomainMutation } from '../store/api/domainApi';
import { useFetchDocumentsQuery, useUploadDocumentMutation } from '../store/api/documentsApi';
import { useUploadCrmDocumentMutation } from '../store/api/crmDocumentsApi';
import { useSubmitFormMutation } from '../store/api/submissionApi';

const schema = z.object({
  main_domain: z.string().min(1, 'Domain is required'),
  subdomain: z.string().min(1, 'Subdomain is required'),
});

type FormValues = z.infer<typeof schema>;

const DEFAULT_DOCUMENTS = [
  { code: 'LOGO', name: 'Upload Logo file here\nMax file size : 5Mb', is_mandatory: true, file_url: null },
  { code: 'THEME', name: 'Theme Image for Login Page\n(Optional) Max file size : 25Mb', is_mandatory: false, file_url: null },
  { code: 'COI', name: 'Company Incorporation\nCertificate', is_mandatory: true, file_url: null },
  { code: 'GST', name: 'GST Certificate*', is_mandatory: true, file_url: null },
  { code: 'PAN', name: 'PAN Card*', is_mandatory: true, file_url: null },
  { code: 'PHOTO_ID', name: 'Photo ID proof of\nthe signatory person', is_mandatory: true, file_url: null },
  { code: 'PURCHASE', name: 'Purchase Order*', is_mandatory: true, file_url: null },
  { code: 'NOC', name: 'No Objection Certificate\nfor secured storage of data', is_mandatory: true, file_url: null },
  { code: 'SERVICE', name: 'Service Agreement\n(Signed and Sealed)', is_mandatory: true, file_url: null },
];

export default function Step6DomainDocuments() {
  const dispatch = useAppDispatch();
  const pendingOnboardingDocs = useAppSelector((s) => s.pendingFiles.onboardingDocs);
  const { data: domainData } = useFetchDomainQuery();
  const { data: documents } = useFetchDocumentsQuery();
  const [saveDomain, { isLoading: savingDomain }] = useSaveDomainMutation();
  const [uploadDoc] = useUploadDocumentMutation();
  const [uploadCrmDoc] = useUploadCrmDocumentMutation();
  const [submitForm, { isLoading: submitting }] = useSubmitFormMutation();

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { main_domain: '', subdomain: '' },
  });

  useEffect(() => {
    if (domainData) {
      reset({ main_domain: domainData.main_domain, subdomain: domainData.subdomain });
    }
  }, [domainData, reset]);

  const handleFileSelect = useCallback((code: string, file: File) => {
    dispatch(addOnboardingDoc({ code, file }));
  }, [dispatch]);

  const handleFileRemove = useCallback((code: string) => {
    dispatch(removeOnboardingDoc(code));
    const input = fileInputRefs.current[code];
    if (input) input.value = '';
  }, [dispatch]);

  const onSubmit = async (data: FormValues) => {
    try {
      await saveDomain(data).unwrap();

      // Upload all pending CRM documents (from Step 2)
      const crmFiles = getAllCrmFiles();
      if (crmFiles.size > 0) {
        await Promise.all(
          Array.from(crmFiles.entries()).map(([id, file]) =>
            uploadCrmDoc({ document_type_id: id, file }).unwrap(),
          ),
        );
      }

      // Upload all pending onboarding documents (from this step)
      const onboardingFiles = getAllOnboardingFiles();
      if (onboardingFiles.size > 0) {
        await Promise.all(
          Array.from(onboardingFiles.entries()).map(([code, file]) =>
            uploadDoc({ code, file }).unwrap(),
          ),
        );
      }

      await submitForm().unwrap();
      dispatch(clearAll());
      dispatch(nextStep());
    } catch (err) {
      console.error('Step 6 submit error:', err);
    }
  };

  const isSaving = savingDomain || submitting;
  const docs = documents && documents.length > 0 ? documents : DEFAULT_DOCUMENTS;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-4xl">
      <section className="space-y-4">
        <h3 className="text-base font-semibold text-text-primary">Please mention your university domain/website</h3>
        <TextInput label="Domain Name" registration={register('main_domain')} error={errors.main_domain?.message} />
        <div>
          <h3 className="text-base font-semibold text-text-primary mb-1">Please tell the subdomain URL on which you want the existing student to land</h3>
          <p className="text-xs text-text-secondary mb-2">Example: dashboard.headstartuniversity.edu.in</p>
          <TextInput label="Subdomain URL" registration={register('subdomain')} error={errors.subdomain?.message} />
        </div>
      </section>

      <section>
        <h3 className="text-base font-semibold text-text-primary mb-1">Upload Documents</h3>
        <p className="text-xs text-text-secondary mb-4">
          Please upload the required documents below.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {docs.map((doc) => {
            const pending = pendingOnboardingDocs[doc.code];
            const alreadyUploaded = !!doc.file_url;
            const hasFile = !!pending || alreadyUploaded;

            return (
              <div
                key={doc.code}
                className="flex flex-col items-center gap-3 rounded-xl border border-border bg-white p-5 text-center shadow-sm"
              >
                <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
                </svg>
                <span className="text-xs font-medium text-text-primary leading-tight whitespace-pre-line">
                  {doc.name}{doc.is_mandatory && <span className="text-red-500">*</span>}
                </span>

                {hasFile ? (
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] text-green-600 font-medium truncate max-w-[140px]">
                      {pending ? pending.fileName : 'Uploaded'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleFileRemove(doc.code)}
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
                      ref={(el) => { fileInputRefs.current[doc.code] = el; }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileSelect(doc.code, file);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRefs.current[doc.code]?.click()}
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
      </section>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => dispatch(prevStep())}>BACK</Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Submitting...' : 'Submit'}
        </Button>
      </div>
    </form>
  );
}
