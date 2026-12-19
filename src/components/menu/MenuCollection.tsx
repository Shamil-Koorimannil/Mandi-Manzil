import Image from "next/image";
import Link from "next/link";
import { DISHES, MANDI_PORTIONS } from "@/data/dishes";
import styles from "./Menu.module.css";

export function MenuCollection({ preview = false }: { preview?: boolean }) {
  const featured = DISHES.find((dish) => dish.id === "mutton-mandi") ?? DISHES[0];
  const [featuredMeat, ...featuredName] = featured.name.split(" ");
  const collection = preview ? DISHES.filter((dish) =>
    ["chicken-mandi", "alfaham-mandi", "beef-mandi"].includes(dish.id),
  ) : DISHES;
  const FeatureHeading = preview ? "h2" : "h1";
  const CollectionHeading = preview ? "h3" : "h2";
  const DishHeading = preview ? "h4" : "h3";

  return (
    <section className={styles.menu} aria-labelledby="menu-feature-heading">
      <div className={styles.feature}>
        <div className={`site-container ${styles.featureGrid}`}>
          <div className={styles.featurePhoto}>
            <Image src={featured.image} alt={featured.name} fill priority={!preview}
              sizes="(max-width: 760px) 90vw, 48vw" />
          </div>
          <div>
            <p className={styles.kicker}>The Mandi Manzil menu</p>
            <FeatureHeading id="menu-feature-heading" className={styles.featureTitle}>
              <em>{featuredMeat}</em> {featuredName.join(" ")}
            </FeatureHeading>
            <p className={styles.featureDescription}>{featured.description}</p>
            <div className={styles.actions}>
              <Link href={preview ? "/menu" : "#mandi-selection"} className={styles.button}>
                {preview ? "View full menu" : "Browse dishes"}
              </Link>
              <Link href="/branches" className={`${styles.button} ${styles.outline}`}>Find a branch</Link>
            </div>
          </div>
        </div>
      </div>

      <div className={`site-container ${styles.collection}`} id="mandi-selection">
        <CollectionHeading className={styles.collectionTitle}>Find your mandi</CollectionHeading>
        <ul className={styles.grid}>
          {collection.map((dish) => (
            <li key={dish.id} className={styles.card} id={preview ? undefined : dish.id}>
              <div className={styles.cardPhoto}>
                <Image src={dish.image} alt="" fill sizes="(max-width: 580px) 85vw, (max-width: 850px) 46vw, 30vw" />
              </div>
              <DishHeading>{dish.name}</DishHeading>
              <p>{dish.description}</p>
              <p className={styles.servings}>{dish.servings.join(" \u00B7 ")}</p>
              {preview && <Link href={`/menu#${dish.id}`} className={styles.dishLink}>View dish</Link>}
            </li>
          ))}
        </ul>
        {!preview && (
          <section className={styles.portions} aria-labelledby="menu-portion-heading">
            <h2 id="menu-portion-heading">Pick your platter size</h2>
            <p>Enjoy unlimited rice refills with every dine-in platter.</p>
            <ul>
              {MANDI_PORTIONS.map((portion) => (
                <li key={portion.id}><strong>{portion.title}</strong><span>{portion.serves}</span></li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </section>
  );
}
