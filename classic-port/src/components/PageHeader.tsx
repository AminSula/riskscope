import { useNavigate } from 'react-router';

export function PageHeader({ title }: { title: string }) {
  // Angular: (click)="activeComponent.set(null)". With a router, "Back" is a navigation.
  const navigate = useNavigate();
  return (
    <div className="page-header">
      <h2>{title}</h2>
      <button type="button" onClick={() => navigate('/')}>
        Back
      </button>
    </div>
  );
}
