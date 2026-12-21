import { Users } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { SearchBox } from '@/components/ui/SearchBox';
import { Table, TableSkeleton, Td, Th } from '@/components/ui/Table';
import { usePageParam } from '@/hooks/usePageParam';
import { usePageTitle } from '@/hooks/usePageTitle';
import { activeFilters, useUrlFilters } from '@/hooks/useUrlFilters';
import { ROLES } from '@/lib/constants';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { selectUser, useAuthStore } from '@/stores/authStore';
import { useSetUserActive, useUsers } from '../hooks';

const USERS_PER_PAGE = 10;

export default function AdminUsersPage() {
  usePageTitle('Admin · Users');
  const [filters, setFilters] = useUrlFilters(['search']);

  return (
    <>
      <PageHeader title="Users" />

      <div className="mb-4 max-w-md">
        <SearchBox
          value={filters.search}
          onSearch={(search) => setFilters({ search })}
          label="Search users"
          placeholder="Search by name or email"
        />
      </div>

      <UserTable filters={filters} />
    </>
  );
}

function UserTable({ filters }) {
  const currentUser = useAuthStore(selectUser);
  const [page, setPage] = usePageParam();
  const [userToDeactivate, setUserToDeactivate] = useState(null);
  const setUserActive = useSetUserActive();
  const { data, isPending, isError, error, refetch } = useUsers({
    ...activeFilters(filters),
    page,
    limit: USERS_PER_PAGE,
  });

  if (isPending) return <TableSkeleton rows={USERS_PER_PAGE} />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  const { items: users, pagination } = data;

  if (users.length === 0) {
    return <EmptyState icon={Users} title="No users found" description="Try a different search." />;
  }

  const changeStatus = (user, isActive) =>
    setUserActive.mutate(
      { userId: user._id, isActive },
      {
        onSuccess: () =>
          toast.success(`${user.name} was ${isActive ? 'activated' : 'deactivated'}`),
        onError: (statusError) => toast.error(getErrorMessage(statusError)),
        onSettled: () => setUserToDeactivate(null),
      },
    );

  return (
    <>
      <Table label="Users">
        <thead>
          <tr>
            <Th>User</Th>
            <Th>Role</Th>
            <Th>Status</Th>
            <Th>Joined</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <Td>
                <p className="font-medium">{user.name}</p>
                <p className="text-xs text-slate-600">{user.email}</p>
              </Td>
              <Td>
                <Badge tone={user.role === ROLES.ADMIN ? 'brand' : 'neutral'}>{user.role}</Badge>
              </Td>
              <Td>
                <Badge tone={user.isActive ? 'success' : 'danger'}>
                  {user.isActive ? 'Active' : 'Deactivated'}
                </Badge>
              </Td>
              <Td>{formatDate(user.createdAt)}</Td>
              <Td className="text-right">
                {user._id === currentUser._id ? (
                  <span className="text-sm text-slate-600">This is you</span>
                ) : user.isActive ? (
                  <Button size="sm" variant="secondary" onClick={() => setUserToDeactivate(user)}>
                    Deactivate
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    isLoading={
                      setUserActive.isPending && setUserActive.variables.userId === user._id
                    }
                    onClick={() => changeStatus(user, true)}
                  >
                    Activate
                  </Button>
                )}
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />

      <ConfirmDialog
        isOpen={userToDeactivate !== null}
        title={`Deactivate ${userToDeactivate?.name}?`}
        description="They are signed out immediately and cannot log in until the account is activated again."
        confirmLabel="Deactivate"
        isConfirming={setUserActive.isPending}
        onConfirm={() => changeStatus(userToDeactivate, false)}
        onCancel={() => setUserToDeactivate(null)}
      />
    </>
  );
}
