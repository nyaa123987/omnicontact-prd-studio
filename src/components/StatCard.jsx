export default function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-xl px-5 py-5">
      <p className="text-sm text-omni-navy/50">{label}</p>
      <p className="font-display text-3xl font-bold text-omni-navy mt-2">{value}</p>
    </div>
  );
}
