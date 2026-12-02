// "All Swiss federal authorities" in the top bar of a federal website (Swiss federal design system, TopBar; CD Bund,
// decision of the project owner 20 November 2026: follow the rules for a federal website). Real authorities and their
// public addresses – no fictional data.

export interface FederalAuthority {
  name: string
  /** Official abbreviation in English */
  abbreviation?: string
  url: string
}

export const federalAuthorityGroups: { title: string, authorities: FederalAuthority[] }[] = [
  {
    title: 'Federal Council and Federal Chancellery',
    authorities: [
      { name: 'The Federal Council', url: 'https://www.admin.ch' },
      { name: 'Federal Chancellery', abbreviation: 'FCh', url: 'https://www.bk.admin.ch' }
    ]
  },
  {
    title: 'Departments',
    authorities: [
      { name: 'Federal Department of Foreign Affairs', abbreviation: 'FDFA', url: 'https://www.eda.admin.ch' },
      { name: 'Federal Department of Home Affairs', abbreviation: 'FDHA', url: 'https://www.edi.admin.ch' },
      { name: 'Federal Department of Justice and Police', abbreviation: 'FDJP', url: 'https://www.ejpd.admin.ch' },
      { name: 'Federal Department of Defence, Civil Protection and Sport', abbreviation: 'DDPS', url: 'https://www.vbs.admin.ch' },
      { name: 'Federal Department of Finance', abbreviation: 'FDF', url: 'https://www.efd.admin.ch' },
      { name: 'Federal Department of Economic Affairs, Education and Research', abbreviation: 'EAER', url: 'https://www.wbf.admin.ch' },
      { name: 'Federal Department of the Environment, Transport, Energy and Communications', abbreviation: 'DETEC', url: 'https://www.uvek.admin.ch' }
    ]
  }
]
