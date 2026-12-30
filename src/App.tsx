}

    const existing = users.find((u) => u.email.toLowerCase() === emailClean);

    if (authMode === "login") {
      if (!existing) {
        notify("No account found with that email. Switch to Create Account.");
        return;
      }
      if (existing.password && existing.password !== regPassword) {
        notify("Incorrect password.");
        return;
      }
      setCurrentUser(existing);
      setRegPassword("");
      setPortalOpen(true);
      addLog("USER_LOGGED_IN", `${existing.name} (${existing.role}) logged in.`);
      notify(`Welcome back, ${existing.name}!`);
      return;
    }

    if (!regName.trim()) {
      notify("Enter your full name or agency name.");
      return;
    }
    if (existing) {
      notify("An account with this email already exists. Switch to Log In.");
      return;
    }

    const cleanPhone = regWhatsapp.replace(/\D/g, "");
    const account: UserAccount = {
      id: `usr_${Date.now()}`,
      name: regName.trim(),
      email: emailClean,
      password: regPassword,
      whatsapp: cleanPhone,
      role: regRole,
      agencyOrBio: regBio.trim(),
    };

    setUsers((prev) => [account, ...prev]);
    setCurrentUser(account);
    setRegName("");
    setRegEmail("");
