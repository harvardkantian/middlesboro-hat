// import { Tab, Tabs as TabContainer } from "@mui/material";

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Tabs as TabContainer,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from "./ui/tabs.js";
import { TableIcon } from "lucide-react";
import { People } from "@mui/icons-material";

const Tabs = ({ value: valueData }) => {
  const [value, setValue] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    console.log(997, valueData);
    if (valueData) setValue(valueData);
  }, [valueData]);
  const handleChange = (e, newValue) => {
    setValue(newValue);
    navigate(`/${newValue != "marktable" ? newValue : ""}`)
  }
  console.log(valueData, value, 997);
  // return (
  //   <TabContainer
  //     value={value}
  //     onChange={handleChange}
  //     sx={{ marginBottom: 2 }}
  //     slotProps={{ indicator: { sx: { transition: "none" } } }}
  //   >
  //     <Tab value="marktable" label="marktable" component={Link} to="/" />
  //     <Tab value="teachers" label="teachers" component={Link} to="/teachers" />
  //   </TabContainer>
  // );
  return (
    <TabContainer className="h-12" value={value} onValueChange={(value) => {
      handleChange({}, value);
    }}>
      <TabsList variant="line">
        <TabsTrigger
          value="marktable"
          className="px-5 py-2.5 text-base hover:text-primary data-active:font-semibold data-active:text-primary"
        >
          <TableIcon /> Marktable
        </TabsTrigger>
        <TabsTrigger
          value="teachers"
          className="px-5 py-2.5 text-base hover:text-primary data-active:font-semibold data-active:text-primary"
        >
          <People /> Teachers
        </TabsTrigger>
        <TabsIndicator className="" />
      </TabsList>
    </TabContainer>
  );
};
export default Tabs;
