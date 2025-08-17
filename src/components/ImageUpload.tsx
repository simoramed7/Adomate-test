'use client';

interface ImageUploadProps {
  onImageUpload: (file: File) => void;
}

export default function ImageUpload({ onImageUpload }: ImageUploadProps) {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'image/png') {
        onImageUpload(file);
      } else {
        alert('Please select a PNG image file.');
      }
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      if (file.type === 'image/png') {
        onImageUpload(file);
      } else {
        alert('Please drop a PNG image file.');
      }
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleClick = () => {
    const fileInput = document.getElementById('file-input');
    if (fileInput) {
      fileInput.click();
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-gray-400 transition-colors cursor-pointer"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={handleClick}
      >
        <div className="space-y-4">
          <h3 className="text-xl font-medium text-gray-700">
            Upload PNG Image
          </h3>
          <p className="text-gray-500">
            Drag and drop your PNG image here, or click to browse
          </p>
          <p className="text-sm text-gray-400">
            Only PNG files are supported
          </p>
        </div>
        <input
          id="file-input"
          type="file"
          accept=".png"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
} 