import { NOTIFICATIONS, type NotificationKey, type Profile } from '@/domain/profile';
import { Switch } from '@/shared/ui/Field';
import { useSaveProfile } from '../queries';

export function NotificationsTab({ notifications }: { notifications: Profile['notifications'] }) {
  const save = useSaveProfile();
  return (
    <>
      <h2 className="text-2xl">Notifications</h2>
      <p className="text-muted">Changes save as you make them.</p>
      <div className="mt-3 divide-y divide-line">
        {(Object.keys(NOTIFICATIONS) as NotificationKey[]).map((key) => {
          const [label, description] = NOTIFICATIONS[key];
          return <Switch key={key} label={label} description={description} checked={notifications[key]} onChange={(checked) => save.mutate({ notifications: { ...notifications, [key]: checked } })} />;
        })}
      </div>
    </>
  );
}
