import DemoSessionCard from "../../components/dashboard/DemoSessionCard";

export default function DemoSessions() {
  return (
    <>
      <div className="md-heading">
        <h1>Demo sessions</h1>
        <p>Schedule and manage product demonstrations.</p>
      </div>

      <DemoSessionCard title="Demo sessions" />

      <p>
        Meeting creation and invitation link generation require backend
        integration.
      </p>
    </>
  );
}
