import { PriorityLevel } from "../../../../state/api";
import ReusablePriorityPage from "../reusablePriorityPage";


const High = () => {
  return <ReusablePriorityPage priority={PriorityLevel.high} />;
};

export default High;
