import CrudPage from '../components/CrudPage.jsx';
import { API, call } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Button } from '../components/ui.jsx';

export default function ArtStyles() {
  const { can } = useAuth();
  return (
    <CrudPage
      title="Art Styles"
      intro="The classifications a curator can hold, such as Painting or Imigongo."
      perms={{ create: can('create:artstyles'), edit: can('edit:artstyles'), delete: can('delete:artstyles') }}
      path={API.artStyles}
      blank={{ name: '' }}
      fields={[{ name: 'name', label: 'Name' }]}
      columns={[{ label: 'Name', render: (r) => r.name }]}
      toBody={(f) => ({ name: f.name })}
      toForm={(r) => ({ name: r.name })}
      toolbar={({ load, setRows, show }) => (
        <>
          <Button onClick={load}>All art styles</Button>
          <Button
            onClick={async () => {
              const r = await call('get', API.unusedStyles);
              if (r.status === 200) {
                setRows(r.data);
                show({ status: 200, data: `${r.data.length} art style(s) that no curator holds` });
              } else show(r);
            }}
          >
            Unused art styles
          </Button>
        </>
      )}
    />
  );
}
