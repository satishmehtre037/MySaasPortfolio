import { getClients } from "@/app/actions/clients";
import ClientsList from "./ClientsList";

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <div className="space-y-8">
      <ClientsList initialClients={clients} />
    </div>
  );
}
