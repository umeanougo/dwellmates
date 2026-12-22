export const money = (x: number) => "$" + x.toLocaleString("en-CA");
export const date = (x: string) =>
  x
    ? new Date(x + "T12:00").toLocaleDateString("en-CA", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Flexible";
