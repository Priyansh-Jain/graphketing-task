import { ChevronDown, CircleUserRound } from 'lucide-react';
import { useCallback, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useLogout } from '@/features/auth/hooks';
import { useDismiss } from '@/hooks/useDismiss';
import { selectIsAdmin, selectUser, useAuthStore } from '@/stores/authStore';

const itemClasses = 'block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100';

/** The signed-in user's dropdown in the header: profile, orders, admin panel, log out. */
export function AccountMenu() {
  const user = useAuthStore(selectUser);
  const isAdmin = useAuthStore(selectIsAdmin);
  const logout = useLogout();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  const containerRef = useRef(null);
  const menuId = useId();
  useDismiss(containerRef, isOpen, close);

  const handleLogout = () => {
    close();
    logout.mutate(undefined, {
      onSettled: () => {
        toast.success('You are logged out');
        navigate('/');
      },
    });
  };

  const firstName = user.name.split(' ')[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={`Account menu for ${user.name}`}
        className="flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
      >
        <CircleUserRound className="h-5 w-5" aria-hidden="true" />
        <span className="hidden max-w-28 truncate sm:inline">{firstName}</span>
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </button>

      {isOpen && (
        <ul
          id={menuId}
          className="absolute right-0 z-40 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          <li>
            <Link to="/profile" onClick={close} className={itemClasses}>
              Profile
            </Link>
          </li>
          <li>
            <Link to="/orders" onClick={close} className={itemClasses}>
              Orders
            </Link>
          </li>
          {isAdmin && (
            <li>
              <Link to="/admin" onClick={close} className={itemClasses}>
                Admin panel
              </Link>
            </li>
          )}
          <li className="mt-1 border-t border-slate-200 pt-1">
            <button type="button" onClick={handleLogout} className={itemClasses}>
              Log out
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
