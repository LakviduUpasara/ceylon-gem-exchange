declare module "@svg-maps/sri-lanka" {
  export interface SvgMapLocation {
    id: string;
    name: string;
    path: string;
  }

  export interface SvgMap {
    label: string;
    viewBox: string;
    locations: SvgMapLocation[];
  }

  const sriLankaMap: SvgMap;
  export default sriLankaMap;
}
