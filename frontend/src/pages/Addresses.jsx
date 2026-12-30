import { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";
const fields = {
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  street: "Street and house number",
  city: "City",
  state: "State",
  zipcode: "Postal code",
  country: "Country",
  phone: "Phone number",
};
export default function Addresses() {
  const { profile, saveAccount, accountError } = useContext(ShopContext);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  if (!profile) return <p>{accountError || "Loading addresses…"}</p>;
  const list = profile.addresses || [];
  async function save(addresses) {
    setBusy(true);
    if (await saveAccount("addresses", { addresses })) {
      setEditing(null);
      setDeleting(null);
    }
    setBusy(false);
  }
  function submit(e) {
    e.preventDefault();
    const next = [...list];
    next[editing] = Object.fromEntries(new FormData(e.currentTarget));
    save(next);
  }
  return (
    <>
      <h2 className="text-2xl font-bold mb-6">Saved addresses</h2>
      {editing === null ? (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {list.map((a, i) => (
              <article
                key={a._id}
                className="p-5 border border-stone-400 break-words"
              >
                <strong>
                  {a.firstName} {a.lastName}
                </strong>
                <p>
                  {a.street}, {a.city}, {a.state} {a.zipcode}, {a.country}
                </p>
                <p>
                  {a.email} · {a.phone}
                </p>
                <button
                  disabled={busy}
                  className="underline mt-4 mr-5"
                  onClick={() => {
                    setDeleting(null);
                    setEditing(i);
                  }}
                >
                  Edit
                </button>
                <button
                  disabled={busy}
                  className="underline"
                  onClick={() =>
                    deleting === i
                      ? save(list.filter((_, j) => j !== i))
                      : setDeleting(i)
                  }
                >
                  {deleting === i ? "Confirm deletion" : "Delete"}
                </button>
                {deleting === i && (
                  <button className="ml-4" onClick={() => setDeleting(null)}>
                    Cancel
                  </button>
                )}
              </article>
            ))}
          </div>
          <button
            disabled={busy}
            className="btn"
            onClick={() => setEditing(list.length)}
          >
            <span>Add address</span>
          </button>
        </>
      ) : (
        <form onSubmit={submit} className="max-w-2xl grid sm:grid-cols-2 gap-4">
          {Object.entries(fields).map(([key, title]) => (
            <label key={key}>
              {title}
              <input
                required
                name={key}
                className="block w-full mt-1 p-3"
                type={key === "email" ? "email" : "text"}
                maxLength={200}
                defaultValue={
                  list[editing]?.[key] ?? (key === "country" ? "India" : "")
                }
                pattern={
                  key === "phone"
                    ? "[0-9]{7,15}"
                    : key === "zipcode"
                      ? "[0-9]{5,10}"
                      : undefined
                }
              />
            </label>
          ))}
          <div className="flex gap-4 items-end">
            <button className="btn" disabled={busy}>
              <span>Save address</span>
            </button>
            <button
              type="button"
              className="pb-3"
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </>
  );
}
