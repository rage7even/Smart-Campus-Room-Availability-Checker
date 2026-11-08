import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import type { ValidationResult } from '@/types';

interface Props {
  result: ValidationResult | null;
}

export default function ResultDisplay({ result }: Props) {
  if (!result) {
    return (
      <div className="rounded-xl border-2 border-dashed border-slate-200 p-6 text-center">
        <Clock className="mx-auto mb-2 h-8 w-8 text-slate-300" />
        <p className="text-sm text-slate-400">
          Select your times and click &ldquo;Check Availability&rdquo; to see the
          result.
        </p>
      </div>
    );
  }

  if (result.valid) {
    return (
      <div className="animate-fade-in-up flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
        <CheckCircle2 className="mt-0.5 h-6 w-6 flex-shrink-0 text-emerald-600" />
        <div>
          <h3 className="font-semibold text-emerald-900">Available</h3>
          <p className="mt-0.5 text-sm text-emerald-700">
            The room is available for your selected time. No booking data was
            modified &mdash; this is a read-only check.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-5">
      <XCircle className="mt-0.5 h-6 w-6 flex-shrink-0 text-rose-600" />
      <div>
        <h3 className="font-semibold text-rose-900">Unavailable</h3>
        <p className="mt-0.5 text-sm text-rose-700">{result.reason}</p>
      </div>
    </div>
  );
}
