import ReusablePriorityPage from "../reusablePriorityPage";
import { PriorityLevel } from "../../../../state/api";

const Emergency = () => {
  return <ReusablePriorityPage priority={PriorityLevel.emergency} />;
};

export default Emergency;
