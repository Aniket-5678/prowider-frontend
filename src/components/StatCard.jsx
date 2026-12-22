import {
  Users,
  CheckCircle,
  Clock,
  UserRound,
} from "lucide-react";

const icons = {
  leads: Users,
  allocated: CheckCircle,
  pending: Clock,
  providers: UserRound,
};

function StatCard({ title, value, type, description }) {
  const Icon = icons[type];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
          <Icon size={21} />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold text-slate-900">
        {value ?? 0}
      </h3>

      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}

export default StatCard;