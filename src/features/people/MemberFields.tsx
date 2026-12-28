import { useTranslation } from 'react-i18next';
import { Roles, type Role } from '@/shared/domain/people';
import { Select } from '@/shared/ui/Field';
import { useUnits, type UnitKind } from './peopleApi';

export function RoleSelect({ value, onChange }: { value: Role; onChange: (role: Role) => void }) {
  const { t } = useTranslation();
  return (
    <Select label={t('members.role')} hint={t(`roleHints.${value}`)} value={value} onChange={(event) => onChange(event.target.value as Role)}>
      {Roles.map((role) => <option key={role} value={role}>{t(`roles.${role}`)}</option>)}
    </Select>
  );
}

export function UnitSelect({ kind, value, onChange }: { kind: UnitKind; value: string | null; onChange: (id: string | null) => void }) {
  const { t } = useTranslation();
  const { data } = useUnits(kind);
  const [label, none] = kind === 'teams' ? (['members.team', 'members.noTeam'] as const) : (['members.department', 'members.noDepartment'] as const);
  return (
    <Select label={t(label)} value={value ?? ''} onChange={(event) => onChange(event.target.value || null)}>
      <option value="">{t(none)}</option>
      {data?.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
    </Select>
  );
}
