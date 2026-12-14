export const navigation = [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "About",
      href: "/about",
    },
    {
      label: "Products",
      href: "/",
      children: [
        {
          label: "Loans",
          href: "/loan",
        },
        {
          label: "Savings",
          href: "/savings",
        },
        {
          label: "Shares",
          href: "/shares",
        },
      ],
    },
    {
      label: "Membership",
      href: "/membership",
    },
    // Temporarily hidden from navigation.
    // {
    //   label: "Branches",
    //   href: "/branches",
    // },
    {
      label: "News",
      href: "/news",
    },
    {
      label: "Contact",
      href: "/contact",
    },
  ];
