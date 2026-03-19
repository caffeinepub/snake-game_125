import List "mo:core/List";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Migration "migration";

(with migration = Migration.run)
actor {
  type Score = {
    name : Text;
    distance : Nat;
  };

  module Score {
    public func compareByDistanceDescending(a : Score, b : Score) : Order.Order {
      Nat.compare(b.distance, a.distance);
    };
  };

  let scores = List.empty<Score>();

  func validateName(name : Text) {
    if (name.size() > 20) {
      Runtime.trap("Name must be at most 20 characters. Use less than 12 for portable platforms to prevent second line rendering.");
    };
    if (name.isEmpty()) {
      Runtime.trap("Name cannot be empty");
    };
  };

  public shared ({ caller }) func submitScore(name : Text, distance : Nat) : async () {
    validateName(name);
    let score : Score = { name; distance };
    scores.add(score);
  };

  public query ({ caller }) func getTop10Scores() : async [Score] {
    let sortedScores = scores.toArray().sort(Score.compareByDistanceDescending);
    let len = if (sortedScores.size() < 10) {
      sortedScores.size();
    } else { 10 };
    Array.tabulate(len, func(i) { sortedScores[i] });
  };
};
