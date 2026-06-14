import { empty, lensProp, set } from "ramda";
import { Dispatch, useReducer } from "react";

interface IEmpty {
  type: "empty";
}

interface IReset<T> {
  type: "reset";
  partial: Partial<T>;
}

type IChange<T> = {
  [K in keyof T]: {
    type: "change";
    prop: K;
    value: T[K];
  };
}[keyof T];

interface IEvolve<T> {
  type: "evolve";
  partial: Partial<T>;
}

export type ObjectMutateActions<T> =
  | IChange<T>
  | IEvolve<T>
  | IReset<T>
  | IEmpty;

export type ObjectReducerDispatch<T> = Dispatch<ObjectMutateActions<T>>;

function objectReducer<T>(obj: T, action: ObjectMutateActions<T>): T {
  switch (action.type) {
    case "change":
      return set(lensProp(action.prop), action.value, obj);
    case "evolve":
      return {
        ...obj,
        ...action.partial,
      };
    case "reset":
      return { ...empty(obj), ...action.partial };
    case "empty":
      return empty(obj);
  }
}

export default function useObjectReducer<T extends object>(
  initialState: T
): [value: T, updater: ObjectReducerDispatch<T>] {
  const [value, dispatcher] = useReducer(objectReducer<T>, initialState);

  return [value, dispatcher];
}
