import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

const RootLayout = () => (
  <>
    <div className="flex gap-2">
      <Link to="/" className="[&.active]:font-bold">
      </Link>{' '}

      {/* <Link to="/createpoll" className="[&.active]:font-bold">
      </Link> */}

    </div>
    <hr />
    <Outlet />
    <TanStackRouterDevtools />
  </>
)

export const Route = createRootRoute({ component: RootLayout });
