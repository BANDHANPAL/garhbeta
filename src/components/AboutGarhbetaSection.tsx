import { Card } from "@/components/ui/card";

const details = [
  {
    title: "Location",
    text: "Garbeta is a census town in Garhbeta I CD block, Medinipur Sadar subdivision, Paschim Medinipur district, on the bank of the Shilabati River.",
  },
  {
    title: "Coordinates",
    text: "22.86°N, 87.36°E",
  },
  {
    title: "Population (2011 Census)",
    text: "Total population: 5,109; literacy: 3,886 people (76.06% of population above 6 years).",
  },
  {
    title: "Connectivity",
    text: "Connected by road and rail with nearby cities such as Midnapore, Kharagpur, Bankura, Ghatal, and Howrah. Garbeta railway station code: GBA.",
  },
  {
    title: "Education",
    text: "Noted schools include Garbeta High School, Banerjee Danga High School, Saradamani Girls' High School, Garhbeta Umadevi Girls High School and Monglapota High School. Garbeta College is affiliated with Vidyasagar University.",
  },
  {
    title: "Culture and Tourism",
    text: "Major festivals include Durga Puja, Lakshmi Puja, Saraswati Puja and Kali Puja. Popular places include Gongoni Danga, Sarbamangala Mandir and Raikota Fort.",
  },
];

const AboutGarhbetaSection = () => {
  return (
    <section className="section-container py-12">
      <div className="mb-6">
        <h2 className="text-3xl font-bold">More About Garhbeta</h2>
        <p className="text-muted-foreground mt-2">Key local details for visitors and residents.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {details.map((item) => (
          <Card key={item.title} className="p-5">
            <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
          </Card>
        ))}
      </div>

      <p className="text-xs text-muted-foreground mt-6">
        Source:{" "}
        <a
          href="https://en.wikipedia.org/wiki/Garbeta"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-foreground"
        >
          Wikipedia - Garbeta
        </a>
      </p>
    </section>
  );
};

export default AboutGarhbetaSection;
