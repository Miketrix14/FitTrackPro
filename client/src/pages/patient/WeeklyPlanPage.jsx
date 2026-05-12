import { useAuth } from '../../context/AuthContext.jsx';
import WeeklyPlan from '../../components/WeeklyPlan.jsx';

const WeeklyPlanPage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-4 fade-in pb-2">
      <div>
        <p className="text-xs text-[#64748B]">Esta semana</p>
        <h1 className="text-xl font-bold">Mi Plan Semanal</h1>
      </div>
      <WeeklyPlan patientId={user?.id} />
    </div>
  );
};

export default WeeklyPlanPage;
