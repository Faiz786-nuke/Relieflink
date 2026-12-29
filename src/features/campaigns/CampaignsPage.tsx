import { useSearchParams } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { filterCampaigns, HAZARD_LABEL, HAZARDS, isHazard, type Campaign, type CampaignSort } from '@/domain/campaign';
import { plural } from '@/shared/lib/format';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Button } from '@/shared/ui/Button';
import { SelectField, TextField } from '@/shared/ui/Field';
import { EmptyState, PageHeader } from '@/shared/ui/layout';
import { QueryState } from '@/shared/ui/QueryState';
import { CampaignCard } from './CampaignCard';
import { useCampaigns } from './queries';

const SORTS: Record<CampaignSort, string> = {
  ending: 'Ending soonest',
  gap: 'Largest shortfall',
  funded: 'Closest to goal',
};

/** Search and filters live in the URL so a view can be shared and survives a refresh. */
function useCampaignFilter() {
  const [params, setParams] = useSearchParams();
  const hazard = params.get('type');
  const sort = params.get('sort');
  const filter = {
    search: params.get('q') ?? '',
    hazard: isHazard(hazard) ? hazard : ('all' as const),
    sort: sort && sort in SORTS ? (sort as CampaignSort) : ('ending' as const),
  };
  const update = (name: 'q' | 'type' | 'sort', value: string, unset = '') =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value === unset) next.delete(name);
      else next.set(name, value);
      return next;
    }, { replace: true });
  return { filter, update, clear: () => setParams({}, { replace: true }) };
}

function CampaignResults({ campaigns }: { campaigns: Campaign[] }) {
  const { filter, update, clear } = useCampaignFilter();
  const shown = filterCampaigns(campaigns, filter);
  const count = (hazard: string) => campaigns.filter((campaign) => campaign.hazard === hazard).length;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
        <TextField className="sm:col-span-2 lg:col-span-1" label="Search campaigns or locations" type="search" value={filter.search} onChange={(event) => update('q', event.target.value)} />
        <SelectField label="Disaster type" value={filter.hazard} onChange={(event) => update('type', event.target.value, 'all')}>
          <option value="all">All disasters ({campaigns.length})</option>
          {HAZARDS.map((hazard) => <option key={hazard} value={hazard}>{HAZARD_LABEL[hazard]} ({count(hazard)})</option>)}
        </SelectField>
        <SelectField label="Sort by" value={filter.sort} onChange={(event) => update('sort', event.target.value, 'ending')}>
          {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </SelectField>
      </div>
      <h2 className="sr-only">Results</h2>
      <p role="status" className="mb-4 mt-8 font-semibold">{plural(shown.length, 'campaign')}</p>
      {shown.length > 0 ? (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((campaign) => <li key={campaign.id} className="grid"><CampaignCard campaign={campaign} /></li>)}
        </ul>
      ) : (
        <EmptyState icon={SearchX} title="No campaigns match" action={<Button variant="secondary" onClick={clear}>Clear search and filters</Button>}>
          Try a different place name, or look across all disaster types.
        </EmptyState>
      )}
    </>
  );
}

export default function CampaignsPage() {
  usePageTitle('Campaigns');
  const campaigns = useCampaigns();
  return (
    <>
      <PageHeader title="Active relief campaigns" intro="Choose where your donation goes. Every campaign shows what it needs, what it has, and how long is left." />
      <div className="page py-8">
        <QueryState query={campaigns}>{(data) => <CampaignResults campaigns={data} />}</QueryState>
      </div>
    </>
  );
}
