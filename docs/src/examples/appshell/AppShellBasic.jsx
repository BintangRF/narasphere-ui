import { AppShell, Button, NavMenu } from "narasphere-ui";

// A real app gives AppShell the whole page. Here it is boxed so it fits this
// page: a height and an overflow on className, and a height on the sidebar.
export default function AppShellBasic() {
  return (
    <AppShell
      className="h-96 min-h-0 overflow-auto rounded-lg border"
      sidebarClassName="h-full"
      // The sidebar has no padding of its own: add the one you want.
      sidebar={
        <div className="p-3">
          <NavMenu
            current="/dashboard"
            onSelect={(item, e) => e.preventDefault()}
            items={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Orders", href: "/orders" },
              { label: "Customers", href: "/customers" },
            ]}
          />
        </div>
      }
      header={
        <>
          <strong className="flex-1">Acme ERP</strong>
          <Button variant="outline">Sign out</Button>
        </>
      }
    >
      <h2 className="m-0">Dashboard</h2>
      <p>
        Make the window narrower than 64rem: the sidebar hides and the header
        gets a menu button that opens it as a drawer.
      </p>
    </AppShell>
  );
}
