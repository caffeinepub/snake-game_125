import List "mo:core/List";

module {
  type OldLeaderboardEntry = {
    name : Text;
    score : Nat;
  };

  type OldActor = {
    leaderboard : List.List<OldLeaderboardEntry>;
  };

  type NewScore = {
    name : Text;
    distance : Nat;
  };

  type NewActor = {
    scores : List.List<NewScore>;
  };

  public func run(old : OldActor) : NewActor {
    let newScores = old.leaderboard.map<OldLeaderboardEntry, NewScore>(
      func(oldEntry) {
        {
          name = oldEntry.name;
          distance = oldEntry.score;
        };
      }
    );
    { scores = newScores };
  };
};
