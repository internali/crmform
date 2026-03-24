import { useState, useCallback, memo } from 'react';
import ToggleSwitch from '../components/ui/ToggleSwitch';
import Button from '../components/ui/Button';
import { useAppDispatch } from '../store/store';
import { nextStep, prevStep } from '../store/slices/wizardSlice';
import { useFetchFormConfigQuery, useSaveFormConfigMutation } from '../store/api/formBuilderApi';
import type { SectionConfigResponse, SectionConfigCreate, FieldConfigCreate } from '../types/onboarding';

// local mutable copies of API data

interface LocalField {
  field_id: number;
  field_key: string;
  label: string;
  field_type: string;
  sort_order: number;
  is_enabled: boolean;
}

interface LocalSection {
  section_id: number;
  code: string;
  name: string;
  is_repeatable: boolean;
  sort_order: number;
  is_enabled: boolean;
  comment_text: string;
  fields: LocalField[];
}

function toLocalSections(apiSections: SectionConfigResponse[]): LocalSection[] {
  return apiSections
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((s) => ({
      ...s,
      comment_text: s.comment_text ?? '',
      fields: s.fields
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((f) => ({ ...f })),
    }));
}

function isUGSection(s: LocalSection) {
  return s.code?.toLowerCase().includes('ug') || s.name?.toLowerCase().includes('under graduation');
}

function isPGSection(s: LocalSection) {
  return s.code?.toLowerCase().includes('pg') || s.name?.toLowerCase().includes('post graduation');
}

// field card

const FieldCard = memo(function FieldCard({
  field,
  onToggle,
}: {
  field: LocalField;
  onToggle: () => void;
}) {
  const selected = field.is_enabled;

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-all cursor-pointer hover:shadow-md ${
        selected
          ? 'border-primary bg-blue-50/50 shadow-sm'
          : 'border-border bg-white hover:border-gray-300'
      }`}
    >
      <span
        className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
          selected ? 'border-primary' : 'border-gray-300'
        }`}
      >
        {selected && <span className="w-2 h-2 rounded-full bg-primary" />}
      </span>
      <span className={`text-[11px] leading-tight ${selected ? 'text-primary font-medium' : 'text-text-primary'}`}>
        {field.label}
      </span>
    </button>
  );
});

// Input-style field box for UG/PG

const InputFieldBox = memo(function InputFieldBox({
  field,
  onToggle,
}: {
  field: LocalField;
  onToggle: () => void;
}) {
  const selected = field.is_enabled;
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`rounded-lg border px-4 py-3 text-left transition-all cursor-pointer ${
        selected
          ? 'border-primary bg-blue-50/50 shadow-sm'
          : 'border-border bg-white hover:border-gray-300'
      }`}
    >
      <span className={`text-[11px] ${selected ? 'text-primary font-medium' : 'text-text-secondary'}`}>
        {field.label}
      </span>
    </button>
  );
});

// Semester table for UG/PG 

const SemesterTable = memo(function SemesterTable({
  semesterCount,
  maxMarksLabel,
  rowLabelSuffix,
}: {
  semesterCount: number;
  maxMarksLabel: string;
  rowLabelSuffix?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-white">
            <th className="px-5 py-3.5 font-semibold text-text-primary w-[22%]">Semester Number*</th>
            <th className="px-5 py-3.5 font-semibold text-text-primary w-[26%]">Completed / Pursuing</th>
            <th className="px-5 py-3.5 font-semibold text-text-primary w-[26%]">{maxMarksLabel}*</th>
            <th className="px-5 py-3.5 font-semibold text-text-primary w-[26%]">Obtained Marks*</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: semesterCount }, (_, i) => (
            <tr key={i} className="border-b border-border last:border-b-0">
              <td className="px-5 py-4 text-text-primary font-medium">
                Semester {i + 1}{rowLabelSuffix ? ` ${rowLabelSuffix}` : ''}
              </td>
              <td className="px-5 py-4">
                <select className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary bg-white">
                  <option value="">Status</option>
                  <option value="completed">Completed</option>
                  <option value="pursuing">Pursuing</option>
                </select>
              </td>
              <td className="px-5 py-4">
                <input type="text" className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
              </td>
              <td className="px-5 py-4">
                <input type="text" className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

// Section panel

const SectionPanel = memo(function SectionPanel({
  section,
  sIdx,
  onToggleSection,
  onToggleField,
  onUpdateComment,
}: {
  section: LocalSection;
  sIdx: number;
  onToggleSection: (i: number) => void;
  onToggleField: (s: number, f: number) => void;
  onUpdateComment: (i: number, v: string) => void;
}) {
  const isUG = isUGSection(section);
  const isPG = isPGSection(section);
  const isUGorPG = isUG || isPG;
  const fixedSemesterCount = isUG ? 6 : 4;
  const resultModeFieldKeys = ['ug_result_mode', 'pg_result_mode'];
  const semesterTableFieldKeys = ['ug_table_enabled', 'pg_table_enabled'];
  const resultModeField = isUGorPG
    ? section.fields.find((f) => resultModeFieldKeys.includes(f.field_key?.toLowerCase()))
    : undefined;
  const semesterTableField = isUGorPG
    ? section.fields.find((f) => semesterTableFieldKeys.includes(f.field_key?.toLowerCase()))
    : undefined;
  const ugPgFields = isUGorPG
    ? section.fields.filter((f) => {
        const fieldKey = f.field_key?.toLowerCase();
        return !resultModeFieldKeys.includes(fieldKey) && !semesterTableFieldKeys.includes(fieldKey);
      })
    : [];

  return (
    <section className="rounded-xl border border-border bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className={`flex items-center justify-between px-5 py-4 ${section.is_enabled ? 'bg-gray-50/60 border-b border-border' : ''}`}>
        <h4 className="font-medium text-text-primary">{section.name}</h4>
        <ToggleSwitch checked={section.is_enabled} onChange={() => onToggleSection(sIdx)} />
      </div>

      {section.is_enabled && (
        <div className="p-5 space-y-5">
          {isUGorPG && (
            <>
              {resultModeField && (
                <div className="flex items-center gap-6">
                    <span className="text-sm text-text-secondary">Result Mode</span>
                    <label className="flex items-center gap-2 text-sm text-text-primary">
                      <input type="radio" name={`result-mode-${section.section_id}`} defaultChecked className="accent-primary" />
                      <span>Semester</span>
                    </label>
                    <label className="flex items-center gap-2 text-sm text-text-primary">
                      <input type="radio" name={`result-mode-${section.section_id}`} className="accent-primary" />
                      <span>Yearly</span>
                    </label>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {ugPgFields.map((field) => {
                  const actualIdx = section.fields.findIndex((f) => f.field_id === field.field_id);
                  return (
                    <InputFieldBox
                      key={field.field_id}
                      field={field}
                      onToggle={() => onToggleField(sIdx, actualIdx)}
                    />
                  );
                })}
              </div>

              {semesterTableField && (
                <div className="space-y-4 rounded-lg border border-border bg-gray-50/50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-text-primary">Semester Table</p>
                    <ToggleSwitch
                      checked={semesterTableField.is_enabled}
                      onChange={() => {
                        const tableFieldIdx = section.fields.findIndex((f) => f.field_id === semesterTableField.field_id);
                        if (tableFieldIdx !== -1) onToggleField(sIdx, tableFieldIdx);
                      }}
                    />
                  </div>

                  {semesterTableField.is_enabled && (
                    <SemesterTable
                      semesterCount={fixedSemesterCount}
                      maxMarksLabel={isUG ? 'Maximum Marks/CGPA/Grade' : 'Maximum Marks/CGPA'}
                      rowLabelSuffix={isPG ? 'Marks/CGPA*' : undefined}
                    />
                  )}
                </div>
              )}
            </>
          )}

          {!isUGorPG && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
              {section.fields.map((field, fIdx) => (
                <FieldCard
                  key={field.field_id}
                  field={field}
                  onToggle={() => onToggleField(sIdx, fIdx)}
                />
              ))}
            </div>
          )}

          {/* Comment */}
          <textarea
            rows={3}
            placeholder="Add Comments"
            value={section.comment_text}
            onChange={(e) => onUpdateComment(sIdx, e.target.value)}
            className="w-full px-4 py-3 text-sm rounded-lg border border-border outline-none resize-none bg-gray-50/50 placeholder:text-text-secondary/50 focus:border-primary focus:bg-white transition-colors"
          />
        </div>
      )}
    </section>
  );
});

// Main
export default function Step5ApplicationForm() {
  const dispatch = useAppDispatch();
  const { data: backendConfig, isLoading } = useFetchFormConfigQuery();
  const [saveConfig, { isLoading: saving }] = useSaveFormConfigMutation();

  const [sections, setSections] = useState<LocalSection[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Hydrate local state from API response (once)
  if (backendConfig?.sections && !hydrated) {
    const local = toLocalSections(backendConfig.sections);

    setSections(local);
    setHydrated(true);
  }

  const toggleSection = useCallback((idx: number) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, is_enabled: !s.is_enabled } : s)));
  }, []);

  const toggleField = useCallback((sIdx: number, fIdx: number) => {
    setSections((prev) =>
      prev.map((s, si) =>
        si === sIdx
          ? { ...s, fields: s.fields.map((fd, fi) => (fi === fIdx ? { ...fd, is_enabled: !fd.is_enabled } : fd)) }
          : s,
      ),
    );
  }, []);

  const updateComment = useCallback((idx: number, val: string) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, comment_text: val } : s)));
  }, []);

  const onSubmit = async () => {
    setSubmitError('');
    try {
      const payload: { sections: SectionConfigCreate[] } = {
        sections: sections.map((s) => ({
          section_id: s.section_id,
          is_enabled: s.is_enabled,
          comment_text: s.comment_text || null,
          fields: s.fields.map((fd): FieldConfigCreate => ({
            field_id: fd.field_id,
            is_enabled: fd.is_enabled,
          })),
        })),
      };
      await saveConfig(payload).unwrap();
      console.log('Step 5 payload after NEXT:', JSON.stringify(payload, null, 2));
    } catch (err) {
      console.error('Step 5 save error (continuing):', err);
    }
    dispatch(nextStep());
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-text-secondary">
        Loading form configuration...
      </div>
    );
  }

  if (!backendConfig?.sections?.length) {
    return (
      <div className="flex items-center justify-center h-64 text-text-secondary">
        No form configuration available.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1100px]">
      <h3 className="text-base font-semibold text-text-primary">Application Form</h3>

      {sections.map((section, sIdx) => (
        <SectionPanel
          key={section.section_id}
          section={section}
          sIdx={sIdx}
          onToggleSection={toggleSection}
          onToggleField={toggleField}
          onUpdateComment={updateComment}
        />
      ))}

      {/* Legend */}
      {/* <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[11px] text-text-secondary rounded-xl border border-border p-4 bg-white shadow-sm">
        <span className="flex items-center gap-2">
          <span className="inline-flex w-3.5 h-3.5 rounded-full border-2 border-primary items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-primary" />
          </span>
          Selected
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-gray-300" /> Not selected
        </span>
        <span className="italic ml-auto text-text-secondary/60">Click any field to toggle</span>
      </div> */}

      {submitError && <p className="text-sm text-danger">{submitError}</p>}

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={() => dispatch(prevStep())}>BACK</Button>
        <Button onClick={onSubmit} disabled={saving}>{saving ? 'Saving...' : 'NEXT'}</Button>
      </div>
    </div>
  );
}
