import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTruck,
  faRotateLeft,
  faShieldHalved,
  faHeadset,
} from "@fortawesome/free-solid-svg-icons";

const items = [
  {
    icon: faTruck,
    title: "Free Shipping",
    subtitle: "On orders over 500 EGP",
  },
  {
    icon: faRotateLeft,
    title: "Easy Returns",
    subtitle: "14-day return policy",
  },
  {
    icon: faShieldHalved,
    title: "Secure Payment",
    subtitle: "100% secure checkout",
  },
  {
    icon: faHeadset,
    title: "24/7 Support",
    subtitle: "Contact us anytime",
  },
];

export function FeaturesBar() {
  return (
    <section className="bg-primary-50 border-y border-primary-100 py-6">
      <div className="container-fresh">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="size-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 shrink-0">
                <FontAwesomeIcon icon={item.icon} className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-[#101828]">{item.title}</h4>
                <p className="text-xs text-gray-500">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
