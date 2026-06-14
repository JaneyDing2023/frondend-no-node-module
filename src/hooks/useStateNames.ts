import { SelectSourceItem } from "@globalpayments/vega";
import { defaultTo, equals, isNil } from "ramda";
import { useMemo } from "react";

export default function useStateNames(): [
  states: SelectSourceItem[],
  getStateName: (key?: string) => string,
  getStateKey: (description?: string) => string,
] {
  const stateMap = useMemo(
    () =>
      new Map([
        ["AL", "Alabama"],
        ["AK", "Alaska"],
        ["AZ", "Arizona"],
        ["AR", "Arkansas"],
        ["CA", "California"],
        ["CO", "Colorado"],
        ["CT", "Connecticut"],
        ["DE", "Delaware"],
        ["DC", "District Of Columbia"],
        ["FL", "Florida"],
        ["GA", "Georgia"],
        ["HI", "Hawaii"],
        ["ID", "Idaho"],
        ["IL", "Illinois"],
        ["IN", "Indiana"],
        ["IA", "Iowa"],
        ["KS", "Kansas"],
        ["KY", "Kentucky"],
        ["LA", "Louisiana"],
        ["ME", "Maine"],
        ["MD", "Maryland"],
        ["MA", "Massachusetts"],
        ["MI", "Michigan"],
        ["MN", "Minnesota"],
        ["MS", "Mississippi"],
        ["MO", "Missouri"],
        ["MT", "Montana"],
        ["NE", "Nebraska"],
        ["NV", "Nevada"],
        ["NH", "New Hampshire"],
        ["NJ", "New Jersey"],
        ["NM", "New Mexico"],
        ["NY", "New York"],
        ["NC", "North Carolina"],
        ["ND", "North Dakota"],
        ["OH", "Ohio"],
        ["OK", "Oklahoma"],
        ["OR", "Oregon"],
        ["PA", "Pennsylvania"],
        ["RI", "Rhode Island"],
        ["SC", "South Carolina"],
        ["SD", "South Dakota"],
        ["TN", "Tennessee"],
        ["TX", "Texas"],
        ["UT", "Utah"],
        ["VT", "Vermont"],
        ["VA", "Virginia"],
        ["WA", "Washington"],
        ["WV", "West Virginia"],
        ["WI", "Wisconsin"],
        ["WY", "Wyoming"],
        ["AA", "Armed Forces Americas"],
        ["AP", "Armed Forces Pacific"],
        ["AE", "Armed Forces Others"],
        ["AS", "American Samoa"],
        ["GU", "Guam"],
        ["MP", "Northern Mariana Islands"],
        ["PR", "Puerto Rico"],
        ["UM", "United States Minor Outlying Islands"],
        ["VI", "Virgin Islands"],
      ]),
    []
  );

  const getStateKey = (description?: string) => {
    if (isNil(description)) {
      return "";
    }

    for (const [key, value] of stateMap) {
      if (equals(value, description)) {
        return key;
      }
    }

    return description;
  };

  const getStateName = (key?: string) => {
    if (isNil(key)) {
      return "";
    }

    const defaultValue = defaultTo(key);

    return defaultValue(stateMap.get(key));
  };

  const getStateItems = useMemo((): SelectSourceItem[] => {
    const states: SelectSourceItem[] = [];

    for (const [key, value] of stateMap) {
      states.push({ id: key, displayName: value });
    }

    return states;
  }, [stateMap]);

  return [getStateItems, getStateName, getStateKey];
}
