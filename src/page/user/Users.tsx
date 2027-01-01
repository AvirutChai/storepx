import { useCallback, useEffect, useState } from "react";
import { Popconfirm, message } from "antd";
import { UserAPI, authErrorText, type BackendUser } from "../../api/agent";
import AddUserDialog from "./AddUserDialog";
import ChangePasswordDialog from "./ChangePasswordDialog";
import "../product/Products.css";

export default function Users() {
  /** null = กำลังโหลด */
  const [users, setUsers] = useState<BackendUser[] | null>(null);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<"add" | "password" | null>(null);

  const loadUsers = useCallback(
    () =>
      UserAPI.getAll()
        .then((list) => {
          setUsers(list);
          setError("");
        })
        .catch((err) => setError(authErrorText(err))),
    []
  );

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const deleteUser = async (user: BackendUser) => {
    try {
      await UserAPI.delete(user.id);
      message.success(`ลบผู้ใช้ ${user.username} แล้ว`);
    } catch (err) {
      message.error(`ลบไม่สำเร็จ: ${authErrorText(err)}`);
    }
    await loadUsers();
  };

  return (
    <div className="products">
      <div className="products__heading">
        <h1>จัดการผู้ใช้{users && ` (${users.length} บัญชี)`}</h1>
        <button type="button" className="products__add" onClick={() => setDialog("add")}>
          + เพิ่มผู้ใช้
        </button>
      </div>

      <div className="products__box products__table-box">
        <table style={{ minWidth: 0 }}>
          <thead>
            <tr>
              <th>ชื่อผู้ใช้</th>
              <th>วันที่เพิ่ม</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {error || !users ? (
              <tr>
                <td colSpan={3} className="products__empty">
                  {error || "กำลังโหลด..."}
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td className="products__strong">
                    {user.username}{" "}
                    {user.isMe && <span className="products__category">บัญชีของคุณ</span>}
                  </td>
                  <td>
                    {new Date(user.createdAt).toLocaleDateString("th-TH", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td>
                    <div className="products__actions">
                      {user.isMe ? (
                        <button
                          type="button"
                          className="products__edit"
                          onClick={() => setDialog("password")}
                        >
                          เปลี่ยนรหัสผ่าน
                        </button>
                      ) : (
                        <Popconfirm
                          title={`ลบผู้ใช้ ${user.username}`}
                          description="บัญชีนี้จะออกจากระบบทันที และกู้คืนไม่ได้"
                          okText="ลบ"
                          cancelText="ยกเลิก"
                          okButtonProps={{ danger: true }}
                          onConfirm={() => deleteUser(user)}
                        >
                          <button
                            type="button"
                            className="products__out"
                            aria-label={`ลบผู้ใช้ ${user.username}`}
                          >
                            ลบ
                          </button>
                        </Popconfirm>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {dialog === "add" && <AddUserDialog onAdded={loadUsers} onClose={() => setDialog(null)} />}
      {dialog === "password" && <ChangePasswordDialog onClose={() => setDialog(null)} />}
    </div>
  );
}
