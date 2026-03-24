import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod/v4';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import TextInput from '../components/ui/TextInput';
import SelectDropdown from '../components/ui/SelectDropdown';
import Button from '../components/ui/Button';
import { useAppDispatch } from '../store/store';
import { nextStep } from '../store/slices/wizardSlice';
import { useFetchBasicDetailsQuery, useSaveBasicDetailsMutation, useUpdateBasicDetailsMutation } from '../store/api/basicDetailsApi';
import { useFetchPocsQuery, useCreatePocMutation, useUpdatePocMutation } from '../store/api/pocApi';

const pocSchema = z.object({
  name: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  mobile: z.string().min(1, 'Required'),
});

const schema = z.object({
  institution_name: z.string().min(1, 'Institution name is required'),
  country: z.string().min(1, 'Country is required'),
  state: z.string().min(1, 'State is required'),
  city: z.string().min(1, 'City is required'),
  address: z.string().min(1, 'Address is required'),
  website: z.string().min(1, 'Website is required').url('Enter a valid URL (must start with https://)'),
  pocs: z.array(pocSchema).min(1, 'At least one POC is required'),
});

type FormData = z.infer<typeof schema>;

const COUNTRIES = [
  { value: 'India', label: 'India' },
  { value: 'USA', label: 'United States' },
  { value: 'UK', label: 'United Kingdom' },
];

const STATES: Record<string, { value: string; label: string }[]> = {
  India: [
    { value: 'Maharashtra', label: 'Maharashtra' },
    { value: 'Karnataka', label: 'Karnataka' },
    { value: 'Delhi', label: 'Delhi' },
    { value: 'Tamil Nadu', label: 'Tamil Nadu' },
    { value: 'Uttar Pradesh', label: 'Uttar Pradesh' },
    { value: 'New Delhi', label: 'New Delhi' },
  ],
  USA: [
    { value: 'California', label: 'California' },
    { value: 'Texas', label: 'Texas' },
    { value: 'New York', label: 'New York' },
  ],
  UK: [
    { value: 'England', label: 'England' },
    { value: 'Scotland', label: 'Scotland' },
  ],
};

const CITIES: Record<string, { value: string; label: string }[]> = {
  Maharashtra: [{ value: 'Mumbai', label: 'Mumbai' }, { value: 'Pune', label: 'Pune' }],
  Karnataka: [{ value: 'Bangalore', label: 'Bangalore' }, { value: 'Mysore', label: 'Mysore' }],
  Delhi: [{ value: 'New Delhi', label: 'New Delhi' }, { value: 'Delhi', label: 'Delhi' }],
  'New Delhi': [{ value: 'New Delhi', label: 'New Delhi' }, { value: 'Delhi', label: 'Delhi' }],
  'Tamil Nadu': [{ value: 'Chennai', label: 'Chennai' }],
  'Uttar Pradesh': [{ value: 'Lucknow', label: 'Lucknow' }, { value: 'Noida', label: 'Noida' }],
  California: [{ value: 'Los Angeles', label: 'Los Angeles' }, { value: 'San Francisco', label: 'San Francisco' }],
  Texas: [{ value: 'Houston', label: 'Houston' }, { value: 'Dallas', label: 'Dallas' }],
  'New York': [{ value: 'New York City', label: 'New York City' }],
  England: [{ value: 'London', label: 'London' }],
  Scotland: [{ value: 'Edinburgh', label: 'Edinburgh' }],
};

export default function Step1BasicDetails() {
  const dispatch = useAppDispatch();
  const { data: basicDetails } = useFetchBasicDetailsQuery();
  const { data: existingPocs } = useFetchPocsQuery();
  const [saveDetails, { isLoading: isSaving }] = useSaveBasicDetailsMutation();
  const [updateDetails] = useUpdateBasicDetailsMutation();
  const [createPoc] = useCreatePocMutation();
  const [updatePoc] = useUpdatePocMutation();

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      institution_name: '',
      country: '',
      state: '',
      city: '',
      address: '',
      website: '',
      pocs: [{ name: '', email: '', mobile: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'pocs' });

  useEffect(() => {
    if (basicDetails || existingPocs) {
      reset({
        institution_name: basicDetails?.institution_name ?? '',
        country: basicDetails?.country ?? '',
        state: basicDetails?.state ?? '',
        city: basicDetails?.city ?? '',
        address: basicDetails?.address ?? '',
        website: basicDetails?.website ?? '',
        pocs: existingPocs?.length
          ? existingPocs.map((p) => ({ name: p.name, email: p.email, mobile: p.mobile }))
          : [{ name: '', email: '', mobile: '' }],
      });
    }
  }, [basicDetails, existingPocs, reset]);

  const country = watch('country');
  const state = watch('state');

  const onSubmit = async (data: FormData) => {
    try {
      const { pocs, ...details } = data;

      try {
        if (basicDetails?.id) {
          await updateDetails(details).unwrap();
        } else {
          await saveDetails(details).unwrap();
        }
      } catch (err) {
        console.error('Failed to save basic details:', err);
        return;
      }

      for (let i = 0; i < pocs.length; i++) {
        const poc = pocs[i];
        const existingPoc = existingPocs?.[i];
        try {
          if (existingPoc?.id) {
            await updatePoc({ id: existingPoc.id, data: poc }).unwrap();
          } else {
            await createPoc({ ...poc, is_primary: i === 0 }).unwrap();
          }
        } catch (err) {
          console.error(`Failed to save POC ${i}:`, err);
        }
      }

      dispatch(nextStep());
    } catch (err) {
      console.error('Step 1 submission error:', err);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
      <section>
        <h3 className="text-base font-semibold text-text-primary mb-4">Basic Details</h3>
        <div className="space-y-4">
          <TextInput label="Institution Name" registration={register('institution_name')} error={errors.institution_name?.message} />
          <div className="grid grid-cols-3 gap-4">
            <SelectDropdown label="Country" options={COUNTRIES} registration={register('country')} error={errors.country?.message} />
            <SelectDropdown label="State" options={STATES[country] ?? []} registration={register('state')} error={errors.state?.message} />
            <SelectDropdown label="City" options={CITIES[state] ?? []} registration={register('city')} error={errors.city?.message} />
          </div>
          <TextInput label="Address" registration={register('address')} error={errors.address?.message} />
          <TextInput label="Main Website URL" registration={register('website')} error={errors.website?.message} placeholder="https://www.example.com" />
        </div>
      </section>

      <section>
        <h3 className="text-base font-semibold text-text-primary mb-4">POC Details</h3>
        <div className="space-y-4">
          {fields.map((field, idx) => (
            <div key={field.id} className="flex gap-4 items-end">
              <TextInput label="Name" registration={register(`pocs.${idx}.name`)} error={errors.pocs?.[idx]?.name?.message} className="flex-1" />
              <TextInput label="Mobile No" registration={register(`pocs.${idx}.mobile`)} error={errors.pocs?.[idx]?.mobile?.message} className="flex-1" />
              <TextInput label="Mail ID" registration={register(`pocs.${idx}.email`)} error={errors.pocs?.[idx]?.email?.message} className="flex-1" />
              {fields.length > 1 && (
                <button type="button" onClick={() => remove(idx)} className="mb-1 text-danger hover:text-red-700 cursor-pointer">
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => append({ name: '', email: '', mobile: '' })}
            className="flex items-center gap-1 text-primary text-sm font-medium hover:underline cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add POC
          </button>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'NEXT'}
        </Button>
      </div>
    </form>
  );
}
