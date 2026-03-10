import { useEffect, useState } from "react";
import Header from "../../../components/dashboard/Header";
import { useUserApi } from "../../../state/axiosApi";

const Profile = () => {
  const { getCurrentUser } = useUserApi();
  const [userData, setUserData] = useState<Awaited<ReturnType<typeof getCurrentUser>> | null>(null);
  const [loading, setLoading] = useState(true);

  const labelStyles = "block text-sm font-medium dark:text-white";
  const textStyles =
    "mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 dark:text-white";

  useEffect(() => {
    setLoading(true);
    getCurrentUser()
      .then((data) => {
        setUserData(data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8">
      <Header name="Mon Profile" />
      <div className="space-y-4">
        <div>
          <label className={labelStyles}>Username</label>
          <div className={textStyles}>{userData?.credentials.username}</div>
        </div>
        <div>
          <label className={labelStyles}>Email</label>
          <div className={textStyles}>{userData?.credentials.email}</div>
        </div>
        <div>
          <label className={labelStyles}>Organisation</label>
          <div className={textStyles}>{userData?.organization.name}</div>
        </div>
        <div>
          <label className={labelStyles}>Role</label>
          <div className={textStyles}>{userData?.credentials.role}</div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
