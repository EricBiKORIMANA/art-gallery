import CrudPage from '../components/CrudPage.jsx';
import { API, call } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Button } from '../components/ui.jsx';

export default function ExhibitionHalls() {
  const { can } = useAuth();
  return (
    <CrudPage
      title="Exhibition Halls"
      intro="The numbered halls where curators are assigned."
      perms={{ create: can('create:halls'), edit: can('edit:halls'), delete: can('delete:halls') }}
      path={API.halls}
      blank={{ hallNumber: '', name: '' }}
      fields={[
        { name: 'hallNumber', label: 'Hall number', type: 'number' },
        { name: 'name', label: 'Name' },
      ]}
      columns={[
        { label: 'Hall number', render: (r) => r.hallNumber },
        { label: 'Name', render: (r) => r.name },
      ]}
      toBody={(f) => ({ hallNumber: Number(f.hallNumber), name: f.name })}
      toForm={(r) => ({ hallNumber: r.hallNumber, name: r.name })}
      toolbar={({ load, setRows, show }) => (
        <>
          <Button onClick={load}>All halls</Button>
          <Button
            onClick={async () => {
              const r = await call('get', API.freeHalls);
              if (r.status === 200) {
                setRows(r.data);
                show({ status: 200, data: `${r.data.length} free exhibition hall(s)` });
              } else show(r);
            }}
          >
            Free halls
          </Button>
        </>
      )}
    />
  );
}
