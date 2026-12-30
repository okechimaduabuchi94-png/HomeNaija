```tsx
      location: location.trim(),
      price: price.trim(),
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      whatsapp: listingWhatsapp.replace(/\D/g, ""),
      boostTier: selectedBoost,
      boostExpiresAt: computeBoostExpiry(selectedBoost),
      approved: false,
      createdAt: Date.now(),
    };
    setListings((prev) => [newItem, ...prev]);
    setTitle("");
    setLocation("");
    setPrice("");
    setListingWhatsapp("");
    setSelectedBoost("None");
    addLog("LISTING_CREATED", `${currentUser.name} submitted "${newItem.title}".`);
    notify("Property submitted! Pending Admin approval.");
  }

  function handleBookInspection(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || !activeBookingProp) {
      notify("Please log in to book an inspection.");
      return;
    }
    const booking: InspectionBooking = {
      id: `ins_${Date.now()}`,
      propertyId: activeBookingProp.id,
      propertyTitle: activeBookingProp.title,
      seekerId: currentUser.id,
      seekerName: currentUser.name,
      seekerWhatsapp: currentUser.whatsapp,
      agentId: activeBookingProp.ownerId,
      preferredDate: bookDate,
      preferredTime: bookTime,
      status: "Pending",
      createdAt: Date.now(),
    };
    setInspections((prev) => [booking, ...prev]);
    setActiveBookingProp(null);
    setBookDate("");
    setBookTime("10:00");
    notify("Inspection request sent!");
  }

  function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser || !activeChatProp || !chatText.trim()) {
      notify("Please log in and enter a message.");
      return;
    }
    const message: DirectMessage = {
      id: `msg_${Date.now()}`,
      propertyId: activeChatProp.id,
      propertyTitle: activeChatProp.title,
      senderId: currentUser.id,
      senderName: currentUser.name,
      receiverId: activeChatProp.ownerId,
      body: chatText.trim(),
      createdAt: Date.now(),
    };
    setMessages((prev) => [message, ...prev]);
    setChatText("");
    notify("Message sent!");
  }

  const approvedListings = useMemo(
    () => listings.filter((l) => l.approved),
    [listings]
  );

  const filteredListings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...approvedListings].sort((a, b) => {
      const aBoost = a.boostExpiresAt > Date.now() ? BOOST_RANK[a.boostTier] : 0;
      const bBoost = b.boostExpiresAt > Date.now() ? BOOST_RANK[b.boostTier] : 0;
      return bBoost - aBoost || b.createdAt - a.createdAt;
    });
    if (!q) return sorted;
    return sorted.filter((l) =>
      `${l.title} ${l.type} ${l.location} ${l.price} ${l.ownerName}`
        .toLowerCase()
        .includes(q)
    );
  }, [approvedListings, search]);

  const activeThreadMessages = useMemo(() => {
    if (!currentUser || !activeChatProp) return [];
    return messages
      .filter(
        (m) =>
          m.propertyId === activeChatProp.id &&
          ((m.senderId === currentUser.id &&
            m.receiverId === activeChatProp.ownerId) ||
            (m.senderId === activeChatProp.ownerId &&
              m.receiverId === currentUser.id))
      )
      .sort((a, b) => a.createdAt - b.createdAt);
  }, [messages, currentUser, activeChatProp]);

  function getWhatsAppHref(phone: string, message: string) {
    const clean = phone.replace(/\D/g, "");
    return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
  }

  function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    if (adminPinInput === adminPin) {
      setAdminUnlocked(true);
      setAdminPinInput("");
      addLog("ADMIN_LOGIN", "Admin dashboard unlocked.");
      notify("Admin access granted.");
    } else {
      addLog("ADMIN_LOGIN_FAILED", "Incorrect admin PIN.", "warn");
      notify("Incorrect admin PIN.");
    }
  }

  return (
    <>
      <header className="hn-header">
        <div className="hn-nav">
          <a
            href="#home"
            className="hn-brand"
            onClick={() => {
              setView("marketplace");
              setPortalOpen(false);
            }}
          >
            <span className="hn-brand-mark">HN</span>
            <span>Home Naija</span>
          </a>

          <button
            className="hn-menu-toggle"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            ☰
          </button>

          <nav className={menuOpen ? "hn-nav-links open" : "hn-nav-links"}>
            <button
              onClick={() => {
                setView("marketplace");
                setPortalOpen(false);
                setMenuOpen(false);
              }}
            >
              Home
            </button>
            <button
              onClick={() => {
                if (!currentUser) {
                  setRegRole("seeker");
                  setAuthMode("login");
                }
                setPortalOpen(false);
                setView("seeker-dash");
                setMenuOpen(false);
              }}
            >
              Seeker Dashboard
            </button>
            <button
              onClick={() => {
                if (!currentUser) {
                  setRegRole("agent");
                  setAuthMode("login");
                }
                setPortalOpen(false);
                setView("agent-dash");
                setMenuOpen(false);
              }}
            >
              Agent Dashboard
            </button>
            <button
              onClick={() => {
                setPortalOpen(false);
                setView("admin-dash");
                setMenuOpen(false);
              }}
            >
              Admin
            </button>
          </nav>
        </div>
      </header>

      {toast && <div className="hn-toast">{toast}</div>}

      {view === "marketplace" && (
        <main id="home">
          <section className="hn-hero">
            <div className="hn-hero-content">
              <span className="hn-eyebrow">YOUR HOME, YOUR FUTURE</span>
              <h1>Find Your Place in Nigeria</h1>
              <p>
                Discover properties, connect with trusted agents, and make your
                next move with confidence.
              </p>
              <div className="hn-hero-actions">
                <button
                  className="primary-button"
                  onClick={() => {
                    setPortalOpen(false);
                    setRegRole("seeker");
                    setAuthMode("register");
                    setView("seeker-dash");
                  }}
                >
                  Register as Seeker
                </button>
                <button
                  className="secondary-button"
                  onClick={() => {
                    setPortalOpen(false);
                    setRegRole("agent");
                    setAuthMode("register");
                    setView("agent-dash");
                  }}
                >
                  Register as Agent
                </button>
              </div>
            </div>
          </section>

          <section className="hn-market-section">
            <div className="hn-section-heading">
              <div>
                <span className="hn-eyebrow">EXPLORE PROPERTIES</span>
                <h2>Find a property that feels like home</h2>
              </div>
              <input
                type="search"
                placeholder="Search by title, location, type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="hn-listing-grid">
              {filteredListings.length === 0 ? (
                <div className="hn-empty-state">
                  <h3>No properties found</h3>
                  <p>Try another search or check back later.</p>
                </div>
              ) : (
                filteredListings.map((item) => (
                  <article className="hn-listing-card" key={item.id}>
                    <div className="hn-listing-image">
                      {item.images?.[0] ? (
                        <img src={item.images[0]} alt={item.title} />
                      ) : (
                        <div className="hn-image-placeholder">Home Naija</div>
                      )}
                      {item.boostTier !== "None" &&
                        item.boostExpiresAt > Date.now() && (
                          <span className={`hn-boost hn-boost-${item.boostTier.toLowerCase()}`}>
                            {item.boostTier}
                          </span>
                        )}
                    </div>
                    <div className="hn-listing-body">
                      <span className="hn-role-pill">{item.type}</span>
                      <h3>{item.title}</h3>
                      <p className="hn-muted">{item.location}</p>
                      <strong className="hn-price">{item.price}</strong>
                      <p className="hn-muted">Listed by {item.ownerName}</p>
                      <div className="hn-card-row">
                        <button
                          className="primary-button"
                          onClick={() => openPropertyDetail(item)}
                        >
                          View Details
                        </button>
                        <button
                          className="hn-btn-ghost"
                          onClick={() => {
                            if (!currentUser) {
                              setRegRole("seeker");
                              setAuthMode("login");
                              setView("seeker-dash");
                              return;
                            }
                            setActiveBookingProp(item);
                          }}
                        >
                          Book Inspection
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </main>
      )}
