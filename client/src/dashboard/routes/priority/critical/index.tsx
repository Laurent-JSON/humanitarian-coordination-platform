import { PriorityLevel } from "../../../../state/api";
import ReusablePriorityPage from "../reusablePriorityPage";

const Critical = () => {
  return <ReusablePriorityPage priority={PriorityLevel.critical} />;
};

export default Critical;
