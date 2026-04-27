import HGPDCard from "./HGPDCard";
import PDSMCard from "./PDSMCard";

const TeamCard = ({ data, role }: any) => {

  
  switch (role) {
    case "PDSM":
      return <PDSMCard data={data} />;

    case "HGPD":
      return <HGPDCard data={data} role={role}/>;

       case "TPSM":
      return <HGPDCard data={data} role={role}/>;

    default:
      return <PDSMCard data={data} />; // fallback
  }
};

export default TeamCard;