import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "@apollo/client";
import cs from "classnames";
import { ADD_WORKSPACE_MEMBER, GET_ADMIN_USERS } from "../../api/queries";
import { SettingsTable } from "../../components/SettingsTable";
import { Button, Select, TextInput } from "../../components/ui";
import styles from "./styles.module.scss";

export interface Member {
  id: number;
  userId: number;
  email: string | null;
  name: string | null;
  role: string;
  connectionName: string | null;
  joinedAt: string;
}

interface UserOption {
  id: number;
  email: string | null;
  name: string | null;
}

// OWNER здесь нет: владение передают, а не выдают — бэк такую роль отклонит.
const ROLES = [
  { value: "ADMIN", label: "Admin" },
  { value: "MEMBER", label: "Member" },
  { value: "VIEWER", label: "Viewer" },
];
const roleLabel = (role: string) =>
  role === "OWNER" ? "Owner" : (ROLES.find((r) => r.value === role)?.label ?? role);

const MIN_SEARCH = 2;
const SEARCH_LIMIT = 8;
const SEARCH_DELAY_MS = 250;

const date = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

const userLabel = (u: { id: number; email: string | null; name: string | null }) =>
  u.email ?? u.name ?? `User #${u.id}`;

type Column = "user" | "role" | "access" | "joined";

/** Состав команды — раскрывается по клику на плитку Members. */
export function MembersTable({ members }: { members: Member[] }) {
  return (
    <SettingsTable<Column, Member>
      columns={[
        { key: "user", label: "User", width: "40%" },
        { key: "role", label: "Role", width: "16%" },
        { key: "access", label: "Access", width: "26%" },
        { key: "joined", label: "Joined", width: "18%" },
      ]}
      rows={members}
      rowKey={(row) => String(row.id)}
      emptyText="No members yet."
      renderCell={(row, key) => {
        switch (key) {
          case "user":
            return (
              <div className={styles.cell}>
                <Link className={cs(styles.rowLink, styles.cellMain)} to={`/users/${row.userId}`}>
                  {userLabel({ id: row.userId, email: row.email, name: row.name })}
                </Link>
                {row.email && row.name && <span className={styles.cellSub}>{row.name}</span>}
              </div>
            );
          case "role":
            return roleLabel(row.role);
          case "access":
            return row.connectionName ?? "Whole workspace";
          case "joined":
            return date(row.joinedAt);
        }
      }}
    />
  );
}

/** Форма добавления существующего пользователя в команду. */
export function TeamSection({
  workspaceId,
  members,
  onChange,
}: {
  workspaceId: number;
  members: Member[];
  onChange: () => void;
}) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  // Выбираем человека, а не почту: users.email в базе не уникален.
  const [picked, setPicked] = useState<UserOption | null>(null);
  const [role, setRole] = useState("MEMBER");
  const [added, setAdded] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const searching = !picked && search.trim().length >= MIN_SEARCH;
  const { data, loading, error } = useQuery<{ adminUsers: { total: number; rows: UserOption[] } }>(
    GET_ADMIN_USERS,
    {
      variables: { search: query, limit: SEARCH_LIMIT, offset: 0 },
      skip: !searching || query.length < MIN_SEARCH,
    },
  );
  // Пока запрос не догнал ввод, прежний ответ не показываем: по нему легко
  // выбрать не того человека.
  const settled = query === search.trim() && !loading;
  const found = settled ? (data?.adminUsers?.rows ?? []) : [];
  const more = settled ? (data?.adminUsers?.total ?? 0) - found.length : 0;

  const inTeam = new Set(members.map((m) => m.userId));

  const [addMember, { loading: adding, error: addError, reset }] = useMutation(ADD_WORKSPACE_MEMBER, {
    onCompleted: () => {
      if (picked) setAdded(`${userLabel(picked)} added as ${roleLabel(role)}.`);
      setPicked(null);
      setSearch("");
      onChange();
    },
    // Текст ошибки показывает addError; без обработчика сетевой сбой ушёл бы
    // необработанным отказом промиса.
    onError: () => undefined,
  });

  return (
    <>
      <h2 className={styles.sectionTitle}>Add a team member</h2>

      <div className={styles.trialCard}>
        <div className={styles.trialForm}>
          <div className={styles.field}>
            <span className={styles.label}>User</span>
            {picked ? (
              <div className={styles.inlineRow}>
                <span className={styles.pickedUser}>{userLabel(picked)}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={adding}
                  onClick={() => {
                    setPicked(null);
                    reset();
                  }}
                >
                  Change
                </Button>
              </div>
            ) : (
              <TextInput
                className={styles.userSearch}
                type="search"
                autoComplete="off"
                aria-label="Find a user by email or name"
                placeholder="Search by email or name…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setAdded(null);
                }}
              />
            )}

            {searching && (
              <div className={styles.userResults} aria-live="polite">
                {error && settled ? (
                  <div className={styles.userHint}>Failed to search users.</div>
                ) : !settled ? (
                  <div className={styles.userHint}>Searching…</div>
                ) : !found.length ? (
                  <div className={styles.userHint}>No account found. The user has to sign up first.</div>
                ) : (
                  <>
                    {found.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        className={styles.userOption}
                        disabled={inTeam.has(u.id)}
                        onClick={() => setPicked(u)}
                      >
                        <span className={styles.cellMain}>{userLabel(u)}</span>
                        <span className={styles.cellSub}>
                          {inTeam.has(u.id) ? "Already in the team" : `${u.name ?? "No name"} · id ${u.id}`}
                        </span>
                      </button>
                    ))}
                    {more > 0 && <div className={styles.userHint}>{more} more — refine the search.</div>}
                  </>
                )}
              </div>
            )}
          </div>

          <div className={styles.field}>
            <span className={styles.label}>Role</span>
            <Select
              className={styles.reasonSelect}
              block
              value={role}
              onChange={setRole}
              options={ROLES}
              disabled={adding}
              ariaLabel="Workspace role"
            />
          </div>

          <div className={styles.inlineRow}>
            <Button
              variant="primary"
              disabled={!picked || adding}
              onClick={() => {
                if (picked) void addMember({ variables: { workspaceId, userId: picked.id, role } });
              }}
            >
              {adding ? "Adding…" : "Add to team"}
            </Button>
            <span className={styles.note}>Gets access to the whole workspace right away, no invitation is sent.</span>
          </div>

          {addError && <div className={styles.formError}>Could not add the user: {addError.message}</div>}
          {added && (
            <div className={styles.ok} role="status">
              {added}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
