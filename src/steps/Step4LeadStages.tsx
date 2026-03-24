import { useEffect, useState, useCallback } from 'react';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';
import RadioCard from '../components/ui/RadioCard';
import Button from '../components/ui/Button';
import { useAppDispatch } from '../store/store';
import { nextStep, prevStep } from '../store/slices/wizardSlice';
import { useFetchPipelineQuery, useSavePipelineMutation } from '../store/api/pipelineApi';
import type { StageCreate, TagCreate, SubStage } from '../types/onboarding';

interface LocalStage extends StageCreate {
  id?: number;
  expanded: boolean;
  newSubStageName: string;
}

interface LocalTag extends TagCreate {
  id?: number;
}

const DEFAULT_STAGES: LocalStage[] = [
  {
    name: 'Admission Confirmed',
    position: 1,
    is_enabled: false,
    comment: null,
    expanded: true,
    newSubStageName: '',
    sub_stages: [
      { name: 'Provisional Admission 1', position: 1, is_enabled: false },
      { name: 'Provisional Admission 2', position: 2, is_enabled: false },
      { name: 'Provisional Admission 3', position: 3, is_enabled: false },
      { name: 'Provisional Admission 4', position: 4, is_enabled: false },
      { name: 'Provisional Admission 5', position: 5, is_enabled: false },
      { name: 'Provisional Admission 6', position: 6, is_enabled: false },
      { name: 'Provisional Admission 7', position: 7, is_enabled: false },
    ],
  },
  { name: 'Not Interested', position: 2, is_enabled: false, comment: null, expanded: false, newSubStageName: '', sub_stages: [] },
  { name: 'Interested', position: 3, is_enabled: false, comment: null, expanded: false, newSubStageName: '', sub_stages: [] },
  { name: 'Follow-Up', position: 4, is_enabled: false, comment: null, expanded: false, newSubStageName: '', sub_stages: [] },
  { name: 'Applied', position: 5, is_enabled: false, comment: null, expanded: false, newSubStageName: '', sub_stages: [] },
  { name: 'Incomplete', position: 6, is_enabled: false, comment: null, expanded: false, newSubStageName: '', sub_stages: [] },
  { name: 'Wrong Number', position: 7, is_enabled: false, comment: null, expanded: false, newSubStageName: '', sub_stages: [] },
  { name: 'Language Barrier', position: 8, is_enabled: false, comment: null, expanded: false, newSubStageName: '', sub_stages: [] },
];

const DEFAULT_TAGS: LocalTag[] = [];

export default function Step4LeadStages() {
  const dispatch = useAppDispatch();
  const { data, isLoading } = useFetchPipelineQuery();
  const [savePipeline, { isLoading: saving }] = useSavePipelineMutation();
  const [stages, setStages] = useState<LocalStage[]>(DEFAULT_STAGES);
  const [tags, setTags] = useState<LocalTag[]>(DEFAULT_TAGS);
  const [newTagName, setNewTagName] = useState('');
  const [newStageName, setNewStageName] = useState('');

  useEffect(() => {
    if (data) {
      if (data.stages?.length > 0) {
        setStages(
          data.stages.map((s) => ({
            id: s.id,
            name: s.name,
            position: s.position,
            is_enabled: s.is_enabled,
            comment: s.comment ?? null,
            expanded: false,
            newSubStageName: '',
            sub_stages: s.sub_stages?.map((ss) => ({ 
              name: ss.name, 
              position: ss.position, 
              is_enabled: ss.is_enabled 
            })) || [],
          })),
        );
      }
      if (data.tags?.length > 0) {
        setTags(
          data.tags.map((t) => ({
            id: t.id,
            name: t.name,
            is_enabled: t.is_enabled,
          })),
        );
      }
    }
  }, [data]);

  const toggleStageExpansion = useCallback((idx: number) => {
    setStages((prev) => prev.map((s, i) => (i === idx ? { ...s, expanded: !s.expanded } : s)));
  }, []);

  const toggleStage = useCallback((idx: number, event?: React.MouseEvent) => {
    if (event) {
      event.stopPropagation();
    }
    setStages((prev) => prev.map((s, i) => {
      if (i !== idx) return s;
      const nowEnabled = !s.is_enabled;
      if (nowEnabled) return { ...s, is_enabled: true };
      return {
        ...s,
        is_enabled: false,
        sub_stages: s.sub_stages?.map((ss) => ({ ...ss, is_enabled: false })) || [],
      };
    }));
  }, []);

  const toggleSubStage = useCallback((stageIdx: number, subIdx: number) => {
    setStages((prev) =>
      prev.map((s, i) => {
        if (i !== stageIdx) return s;
        const updatedSubs = s.sub_stages?.map((ss, j) =>
          j === subIdx ? { ...ss, is_enabled: !ss.is_enabled } : ss
        ) || [];
        const anyEnabled = updatedSubs.some((ss) => ss.is_enabled);
        return { ...s, sub_stages: updatedSubs, is_enabled: anyEnabled || s.is_enabled };
      }),
    );
  }, []);

  const updateNewSubName = useCallback((stageIdx: number, value: string) => {
    setStages((prev) => prev.map((s, i) => (i === stageIdx ? { ...s, newSubStageName: value } : s)));
  }, []);

  const addSubStage = useCallback((stageIdx: number) => {
    setStages((prev) =>
      prev.map((s, i) => {
        if (i !== stageIdx || !s.newSubStageName.trim()) return s;
        const newSub: SubStage = { 
          name: s.newSubStageName.trim(), 
          position: (s.sub_stages?.length || 0) + 1, 
          is_enabled: true 
        };
        return { 
          ...s, 
          sub_stages: [...(s.sub_stages || []), newSub], 
          newSubStageName: '' 
        };
      }),
    );
  }, []);

  const toggleTag = useCallback((idx: number) => {
    setTags((prev) => prev.map((t, i) => (i === idx ? { ...t, is_enabled: !t.is_enabled } : t)));
  }, []);

  const addTag = useCallback(() => {
    if (!newTagName.trim()) return;
    const newTag: LocalTag = { name: newTagName.trim(), is_enabled: true };
    setTags((prev) => [...prev, newTag]);
    setNewTagName('');
  }, [newTagName]);

  const addStage = useCallback(() => {
    if (!newStageName.trim()) return;
    const newStage: LocalStage = {
      name: newStageName.trim(),
      position: stages.length + 1,
      is_enabled: false,
      comment: null,
      expanded: false,
      newSubStageName: '',
      sub_stages: [],
    };
    setStages((prev) => [...prev, newStage]);
    setNewStageName('');
  }, [newStageName, stages.length]);

  const updateComment = useCallback((stageIdx: number, value: string) => {
    setStages((prev) => prev.map((s, i) => (i === stageIdx ? { ...s, comment: value || null } : s)));
  }, []);

  const onSubmit = async () => {
    try {
      const payload = {
        stages: stages.map(({ id, expanded, newSubStageName, ...s }) => ({
          name: s.name,
          position: s.position,
          is_enabled: s.is_enabled,
          comment: s.comment,
          sub_stages: s.sub_stages?.map(({ id: subId, ...ss }) => ss) || [],
        })),
        tags: tags.map(({ id, ...t }) => t),
      };
      await savePipeline(payload).unwrap();
      dispatch(nextStep());
    } catch (err) {
      console.error('Step 4 save error:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-text-secondary">
        Loading pipeline configuration...
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <h3 className="text-base font-semibold text-text-primary">Lead Stages & Tags</h3>

      {/* ── Lead Stages ─────────────────────────────────────── */}
      <div className="space-y-4">
        {stages.map((stage, idx) => (
          <div key={`${stage.name}-${idx}`} className="border border-border rounded-lg bg-white shadow-sm">
            {/* Stage Header */}
            <div className="flex items-center justify-between p-4 cursor-pointer" onClick={() => toggleStageExpansion(idx)}>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleStage(idx);
                  }}
                  className={`flex items-center justify-center w-5 h-5 border-2 rounded transition-colors shrink-0 ${
                    stage.is_enabled ? 'bg-primary border-primary' : 'bg-white border-border'
                  }`}
                >
                  {stage.is_enabled && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                </button>
                <span className="font-medium text-text-primary">{stage.name}</span>
              </div>
              {stage.expanded ? (
                <ChevronUp className="w-5 h-5 text-text-secondary" />
              ) : (
                <ChevronDown className="w-5 h-5 text-text-secondary" />
              )}
            </div>

            {/* Stage Content */}
            {stage.expanded && (
              <div className="px-4 pb-4 border-t border-border">
                {/* Sub-stages Grid */}
                {stage.sub_stages && stage.sub_stages.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 mb-4 mt-4">
                    {stage.sub_stages.map((subStage, subIdx) => (
                      <RadioCard
                        key={`${subStage.name}-${subIdx}`}
                        label={subStage.name}
                        checked={subStage.is_enabled}
                        onChange={() => toggleSubStage(idx, subIdx)}
                      />
                    ))}
                  </div>
                )}

                {/* Add Sub Stage - Only for Admission Confirmed and Not Interested */}
                {(stage.name === 'Admission Confirmed' || stage.name === 'Not Interested') && (
                  <div className="flex items-center gap-2 mb-4">
                    <input
                      type="text"
                      value={stage.newSubStageName}
                      onChange={(e) => updateNewSubName(idx, e.target.value)}
                      placeholder="Add Custom Sub Stage"
                      className="border border-border rounded-md px-3 py-2 text-sm flex-1 outline-none focus:border-primary"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSubStage(idx);
                        }
                      }}
                    />
                    <Button 
                      type="button" 
                      onClick={() => addSubStage(idx)} 
                      className="text-sm px-4 py-2 whitespace-nowrap"
                    >
                      Add Sub Stage
                    </Button>
                  </div>
                )}

                {/* Comments */}
                <div className="mt-4">
                  <textarea
                    rows={2}
                    value={stage.comment || ''}
                    onChange={(e) => updateComment(idx, e.target.value)}
                    placeholder="Add comments..."
                    className="w-full border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary resize-none"
                  />
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Add Custom Stage */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newStageName}
            onChange={(e) => setNewStageName(e.target.value)}
            placeholder="Add Custom Stage"
            className="border border-border rounded-md px-3 py-2 text-sm flex-1 outline-none focus:border-primary"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addStage();
              }
            }}
          />
          <Button 
            type="button" 
            onClick={addStage} 
            className="text-sm px-4 py-2 whitespace-nowrap"
          >
            Add Stage
          </Button>
        </div>
      </div>

      {/* ── Tags ─────────────────────────────────────────────── */}
      <div className="space-y-4">
        <div>
          <h4 className="text-base font-semibold text-text-primary mb-1">Tags</h4>
          <p className="text-sm text-text-secondary">
            Please mention tentative count of annual communication releases. This is just an estimate & can be increased or decreased as per your requirements
          </p>
        </div>

        {tags.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-7 gap-2.5">
            {tags.map((tag, idx) => (
              <RadioCard
                key={`${tag.name}-${idx}`}
                label={tag.name}
                checked={tag.is_enabled}
                onChange={() => toggleTag(idx)}
              />
            ))}
          </div>
        )}

        {/* Add Tags */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="Add Tags"
            className="border border-border rounded-md px-3 py-2 text-sm w-40 outline-none focus:border-primary"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTag();
              }
            }}
          />
          <Button 
            type="button" 
            onClick={addTag} 
            className="text-sm px-4 py-2"
          >
            Add Tags
          </Button>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => dispatch(prevStep())}>BACK</Button>
        <Button onClick={onSubmit} disabled={saving}>{saving ? 'Saving...' : 'NEXT'}</Button>
      </div>
    </div>
  );
}