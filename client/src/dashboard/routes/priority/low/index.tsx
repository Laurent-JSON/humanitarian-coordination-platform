import { PriorityLevel } from "../../../../state/api";
import ReusablePriorityPage from "../reusablePriorityPage";

const Low = () => {
  return <ReusablePriorityPage priority={PriorityLevel.low} />;
};

export default Low;
