import { Link } from "react-router-dom";
import { TypeBadge } from "./Badges";
import { categoryLabel, formatDate, formatDistance, imgUrl } from "../constants";

export default function ItemCard({ item }) {
    const cover = item.images[0]?.url;
    return (
        <Link to={`/items/${item.id}`}
              className="block overflow-hidden rounded-2xl bg-white ring-1 ring-line transition hover:ring-2 hover:ring-ink">
            <div className="relative aspect-[4/3] bg-mist">
                {cover ? (
                    <img src={imgUrl(cover)} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                    <div className="grid h-full place-items-center text-sm font-semibold text-slate">
                        {categoryLabel(item.category)}
                    </div>
                )}
                <div className="absolute left-3 top-3"><TypeBadge type={item.type} /></div>
            </div>
            <div className="p-4">
                <h3 className="truncate font-display text-lg font-bold">{item.title}</h3>
                <p className="mt-1 truncate text-sm text-slate">{item.locationText}</p>
                <p className="text-sm text-slate">{formatDate(item.eventDate)}</p>
                {item.distanceMeters != null && (
                    <p className="text-sm font-semibold">{formatDistance(item.distanceMeters)} away</p>
                )}
            </div>
        </Link>
    );
}