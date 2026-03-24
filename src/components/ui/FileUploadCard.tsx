import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, CheckCircle } from 'lucide-react';
import Button from './Button';

interface FileUploadCardProps {
  label: string;
  maxSizeMb?: number;
  required?: boolean;
  uploadedUrl?: string | null;
  onFileSelect: (file: File) => void;
  isUploading?: boolean;
  buttonVariant?: 'primary' | 'danger' | 'success' | 'warning';
}

export default function FileUploadCard({
  label,
  maxSizeMb,
  required,
  uploadedUrl,
  onFileSelect,
  isUploading,
  buttonVariant = 'primary',
}: FileUploadCardProps) {
  const onDrop = useCallback(
    (files: File[]) => {
      if (files[0]) onFileSelect(files[0]);
    },
    [onFileSelect],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: maxSizeMb ? maxSizeMb * 1024 * 1024 : undefined,
  });

  const isUploaded = !!uploadedUrl;

  return (
    <div
      {...getRootProps()}
      className={`flex flex-col items-center gap-2 p-4 border-2 border-dashed rounded-lg text-center transition-colors cursor-pointer ${
        isDragActive ? 'border-primary bg-blue-50' : isUploaded ? 'border-success bg-green-50' : 'border-border hover:border-gray-400'
      }`}
    >
      <input {...getInputProps()} />
      {isUploaded ? (
        <CheckCircle className="w-8 h-8 text-success" />
      ) : (
        <Upload className="w-8 h-8 text-text-secondary" />
      )}
      <p className="text-xs text-text-primary font-medium">
        {label}{required && <span className="text-danger">*</span>}
      </p>
      {maxSizeMb && <p className="text-[10px] text-text-secondary">Max file size: {maxSizeMb}Mb</p>}
      <Button 
        type="button" 
        variant={isUploaded ? 'success' : buttonVariant} 
        disabled={isUploading} 
        className="text-xs px-4 py-1.5"
      >
        {isUploading ? 'Uploading...' : isUploaded ? 'Uploaded' : 'Upload The Documents'}
      </Button>
    </div>
  );
}
