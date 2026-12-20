import { useState } from 'react';
import { ShieldCheck, Upload } from 'lucide-react';
import { Badge, Button, Card, CardDescription, CardHeader, CardTitle } from '../ui';

export default function VerificationCard({ status, uploading, onUpload }) {
  const [idFile, setIdFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onUpload(idFile);
    if (ok) setIdFile(null);
  };

  return (
    <Card className="border-amber-200 bg-amber-50/50">
      <CardHeader>
        <div>
          <CardTitle className="flex items-center gap-2 text-amber-950">
            <ShieldCheck className="h-5 w-5 text-amber-600" />
            College ID Verification
          </CardTitle>
          <CardDescription className="text-amber-800/80">
            Upload your College ID card (JPEG, PNG, WebP, or PDF) to unlock all campus ordering
            features.
          </CardDescription>
        </div>
        <Badge variant="amber">{status || 'UNVERIFIED'}</Badge>
      </CardHeader>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-2xl border border-dashed border-amber-300 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(e) => setIdFile(e.target.files?.[0] || null)}
          className="text-xs text-[#252525] file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-[#252525] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#141414]"
        />
        <Button type="submit" size="sm" leftIcon={Upload} loading={uploading}>
          Upload College ID
        </Button>
      </form>
    </Card>
  );
}
