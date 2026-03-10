import { PriorityLevel } from "../../../../state/api";
import ReusablePriorityPage from "../reusablePriorityPage";

const Medium = () => {
  return <ReusablePriorityPage priority={PriorityLevel.medium} />;
};

export default Medium;
