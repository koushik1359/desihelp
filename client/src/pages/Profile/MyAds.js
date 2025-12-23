import AdsGrid from "../CategoryView/AdsGrid";

const MyAds = ({filterType, filterAds, filteredAds}) => {
    return (
        <div className="profile-section">
          <h3>My Ads</h3>

          <div className="ads-filter">
            <button className={filterType === "all" ? "active" : ""} onClick={() => filterAds("all")}>All</button>
            <button className={filterType === "approved" ? "active" : ""} onClick={() => filterAds("approved")}>Approved</button>
            <button className={filterType === "pending" ? "active" : ""} onClick={() => filterAds("pending")}>Pending</button>
            <button className={filterType === "rejected" ? "active" : ""} onClick={() => filterAds("rejected")}>Rejected</button>
          </div>

          <AdsGrid ads={filteredAds} />
        </div>
    );
}

export default MyAds;