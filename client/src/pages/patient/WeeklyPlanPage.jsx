import { useAuth } from '../../context/AuthContext.jsx';
import WeeklyPlan from '../../components/WeeklyPlan.jsx';

const WeeklyPlanPage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-4 fade-in">
      <div>
        <p className="text-sm text-slate-500">Esta semana</p>
        <h1 className="text-2xl font-semibold">Mi plan semanal</h1>
      </div>
      <WeeklyPlan patientId={user?.id} />
    </div>
  );
};

export default WeeklyPlanPage;
