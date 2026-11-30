import {
  ShieldCheck,
  Calculator,
  FileText,
  Database,
} from "lucide-react";

export default function Features() {
  const features = [
    {
      title: "VAT Calculation",
      description:
        "Apply Bahamas VAT treatment across taxable, zero-rated, and exempt transactions.",
      icon: Calculator,
    },
    {
      title: "Audit Readiness",
      description:
        "Organize transactions and supporting documents while identifying gaps that may require attention.",
      icon: FileText,
    },
    {
      title: "Controlled Access",
      description:
        "Keep company VAT records in a centralized cloud platform with authenticated, role-based access.",
      icon: ShieldCheck,
    },
    {
      title: "Data Import",
      description:
        "Bring Excel, CSV, and supported PDF financial records into your VAT workflow.",
      icon: Database,
    },
  ];

  return (
    <section id="features" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Purpose-Built VAT Compliance Features
          </h2>

          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Practical tools designed to help Bahamian businesses prepare VAT
            filings, organize supporting records, and improve audit readiness.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={index}
                className="bg-slate-50 rounded-3xl p-8 border hover:shadow-2xl hover:-translate-y-2 transition duration-300"
              >
                <div className="w-16 h-16 rounded-2xl bg-cyan-100 flex items-center justify-center mb-6">
                  <Icon className="w-8 h-8 text-cyan-700" />
                </div>

                <h3 className="text-2xl font-semibold text-slate-900 mb-4">
                  {feature.title}
                </h3>

                <p className="text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}